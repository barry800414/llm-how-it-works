import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Box, CornerDownLeft, OctagonX, Sparkles } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { StepperControls } from '../../components/ui/StepperControls'

interface StoryPreset {
  id: string
  label: string
  promptChars: string[]
  generatedChars: string[] // Last item is '<EOS>'
}

const PRESETS: StoryPreset[] = [
  {
    id: 'yushan',
    label: '知識問答：「台灣最高的山是...」',
    promptChars: ['台', '灣', '最', '高', '的', '山', '是'],
    generatedChars: ['玉', '山', '。', '<EOS>'],
  },
  {
    id: 'weather',
    label: '日常接龍：「今天天氣真好...」',
    promptChars: ['今', '天', '天', '氣', '真', '好', '，'],
    generatedChars: ['要', '去', '散', '步', '嗎', '？', '<EOS>'],
  },
]

interface FlyingTokenState {
  char: string
  key: number
}

export function AutoregressiveLoopDemo() {
  const [presetId, setPresetId] = useState<string>(PRESETS[0].id)
  // step 0 = initial prompt only (haven't run yet)
  // step k (1..N) = after running the black box k times
  const [step, setStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [flyingToken, setFlyingToken] = useState<FlyingTokenState | null>(null)
  const flyTimerRef = useRef<number | null>(null)

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]
  const totalSteps = preset.generatedChars.length + 1 // 0 .. N
  const maxStep = preset.generatedChars.length

  const clearFlyTimer = () => {
    if (flyTimerRef.current !== null) {
      window.clearTimeout(flyTimerRef.current)
      flyTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => clearFlyTimer()
  }, [])

  // Advance one step with a flying-character animation whenever a previous output moves into Input
  const advanceOneStep = () => {
    if (step >= maxStep || flyingToken !== null) return

    const prevOutput = step > 0 ? preset.generatedChars[step - 1] : null
    if (prevOutput && prevOutput !== '<EOS>') {
      setFlyingToken({ char: prevOutput, key: Date.now() })
      clearFlyTimer()
      flyTimerRef.current = window.setTimeout(() => {
        setFlyingToken(null)
        setStep((s) => Math.min(maxStep, s + 1))
      }, 680)
    } else {
      setStep((s) => Math.min(maxStep, s + 1))
    }
  }

  // Auto-play loop
  useEffect(() => {
    if (!isPlaying) return
    if (step >= maxStep) {
      setIsPlaying(false)
      return
    }
    if (flyingToken !== null) return

    const timer = window.setTimeout(() => {
      advanceOneStep()
    }, step === 0 ? 500 : 1050)
    return () => window.clearTimeout(timer)
  }, [isPlaying, step, maxStep, flyingToken])

  const handlePresetChange = (id: string) => {
    clearFlyTimer()
    setFlyingToken(null)
    setIsPlaying(false)
    setPresetId(id)
    setStep(0)
  }

  const handleReset = () => {
    clearFlyTimer()
    setFlyingToken(null)
    setIsPlaying(false)
    setStep(0)
  }

  const handleTogglePlay = () => {
    if (step >= maxStep) {
      clearFlyTimer()
      setFlyingToken(null)
      setStep(0)
      setIsPlaying(true)
    } else {
      setIsPlaying((p) => !p)
    }
  }

  // What was fed INTO the black box on this round, and what came OUT
  const fedGenerated =
    step === 0 ? [] : preset.generatedChars.slice(0, step - 1)
  const currentOutput = step === 0 ? null : preset.generatedChars[step - 1]
  const isFinished = currentOutput === '<EOS>'

  const currentInputChars = [...preset.promptChars, ...fedGenerated]
  const completedChars = [
    ...preset.promptChars,
    ...preset.generatedChars.slice(0, step).filter((c) => c !== '<EOS>'),
  ]

  return (
    <InteractiveCard onReset={handleReset}>
      {/* Preset selector */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-xs font-bold text-stone-500 mr-1">選擇句子：</span>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handlePresetChange(p.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              p.id === presetId
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Stepper Toolbar */}
      <div className="mb-5">
        <StepperControls
          currentStep={step}
          totalSteps={totalSteps}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onPrev={() => {
            clearFlyTimer()
            setFlyingToken(null)
            setIsPlaying(false)
            setStep((s) => Math.max(0, s - 1))
          }}
          onNext={() => {
            setIsPlaying(false)
            advanceOneStep()
          }}
          onReset={handleReset}
          onJumpTo={(idx) => {
            clearFlyTimer()
            setFlyingToken(null)
            setIsPlaying(false)
            setStep(idx)
          }}
          stepLabel={
            flyingToken
              ? `把「${flyingToken.char}」移回左邊加入 Input...`
              : step === 0
                ? '尚未開始（按播放或下一步）'
                : isFinished
                  ? `第 ${step} 輪：輸出停止符號，接龍結束！`
                  : `第 ${step} 輪：預測出「${currentOutput}」`
          }
        />
      </div>

      {/* Main Stage: Input -> Magic Black Box -> Next Char */}
      <div className="relative rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* LEFT: Current Input Sequence */}
          <div
            className={`w-full md:flex-5 rounded-xl bg-white border-2 p-4 shadow-2xs min-h-[144px] flex flex-col justify-between transition-colors ${
              flyingToken ? 'border-blue-400 bg-blue-50/30' : 'border-stone-200'
            }`}
          >
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-2">
              INPUT（送進黑盒子的文字）
            </div>
            <div className="flex flex-wrap gap-1.5 my-auto">
              {currentInputChars.map((ch, idx) => {
                const isPrompt = idx < preset.promptChars.length
                const isLatestAppended =
                  !isPrompt && idx === currentInputChars.length - 1
                return (
                  <motion.span
                    key={`${presetId}-in-${idx}-${ch}`}
                    initial={
                      isLatestAppended
                        ? { scale: 1.25, opacity: 0.4, backgroundColor: '#10b981' }
                        : false
                    }
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className={`inline-flex items-center justify-center min-w-9 h-10 px-2.5 rounded-lg text-base sm:text-lg font-bold border ${
                      isPrompt
                        ? 'bg-stone-100 border-stone-200 text-stone-800'
                        : isLatestAppended
                          ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                          : 'bg-blue-50 border-blue-200 text-blue-800'
                    }`}
                  >
                    {ch}
                  </motion.span>
                )
              })}

              {/* Landing slot indicator while character is flying back */}
              {flyingToken && (
                <span className="inline-flex items-center justify-center min-w-9 h-10 px-2.5 rounded-lg border-2 border-dashed border-blue-400 bg-blue-50/70 text-blue-400 text-sm font-bold animate-pulse">
                  +
                </span>
              )}
            </div>
            <div className="mt-3 text-[11px] text-stone-400">
              共 {currentInputChars.length} 個字（灰底為原始輸入、藍底為接回來的字）
            </div>
          </div>

          <ArrowRight className="w-6 h-6 text-stone-400 shrink-0 rotate-90 md:rotate-0" />

          {/* CENTER: Magic Black Box */}
          <div className="w-full md:flex-3">
            <motion.div
              key={`box-${presetId}-${step}`}
              animate={step > 0 && !flyingToken ? { scale: [1, 1.04, 1] } : {}}
              transition={{ duration: 0.45 }}
              className={`rounded-2xl p-5 text-center border-2 shadow-md transition-colors ${
                isFinished
                  ? 'bg-stone-900 border-rose-500 text-white'
                  : step > 0
                    ? 'bg-stone-900 border-blue-500 text-white shadow-[0_0_24px_rgba(37,99,235,0.25)]'
                    : 'bg-stone-900 border-stone-700 text-white'
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto mb-2.5">
                <Box className="w-7 h-7 text-blue-300" />
              </div>
              <div className="font-extrabold text-base tracking-tight">
                魔術黑盒子
              </div>
              <div className="text-xs font-mono text-stone-400 mt-0.5">
                大語言模型 (LLM)
              </div>
              <div className="mt-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] bg-white/10 text-blue-200">
                <Sparkles className="w-3 h-3" />
                每次只吐出 1 個字
              </div>
            </motion.div>
          </div>

          <ArrowRight className="w-6 h-6 text-stone-400 shrink-0 rotate-90 md:rotate-0" />

          {/* RIGHT: Output Next Token */}
          <div className="w-full md:flex-3 rounded-xl bg-white border border-stone-200 p-4 text-center shadow-2xs min-h-[144px] flex flex-col justify-center items-center">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-2">
              OUTPUT（預測下一個字）
            </div>
            <AnimatePresence mode="wait">
              {currentOutput === null ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm text-stone-400 py-3"
                >
                  按下「播放」或「下一步」
                </motion.div>
              ) : isFinished ? (
                <motion.div
                  key="eos"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 border-2 border-rose-400 text-rose-800 font-mono font-extrabold text-sm">
                    <OctagonX className="w-4 h-4" />
                    &lt;停止符號&gt;
                  </span>
                  <span className="text-xs font-bold text-rose-600">
                    收到停止訊號，結束接龍！
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key={`out-${step}-${currentOutput}`}
                  initial={{ scale: 0.6, opacity: 0, y: -10 }}
                  animate={{
                    scale: flyingToken ? 0.8 : 1,
                    opacity: flyingToken ? 0.25 : 1,
                    y: 0,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                  className="flex flex-col items-center"
                >
                  <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500 text-white text-2xl font-black shadow-sm">
                    {currentOutput}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 mt-2">
                    {flyingToken ? '正在移回左邊...' : '準備接回 Input 尾巴！'}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Animated Return Track: Predicted character flies from Right Output -> Left Input */}
        <div className="relative mt-4 pt-3 border-t border-dashed border-stone-300 min-h-[52px] flex items-center justify-center">
          {/* Curved return rail visual */}
          <svg
            viewBox="0 0 600 44"
            className="hidden md:block absolute inset-x-8 top-1 h-10 w-[calc(100%-4rem)] pointer-events-none"
            preserveAspectRatio="none"
          >
            <path
              d="M 550 2 C 550 38, 50 38, 50 4"
              fill="none"
              stroke={flyingToken ? '#2563eb' : '#d6d3d1'}
              strokeWidth={flyingToken ? '3' : '2'}
              strokeDasharray="6 5"
            />
            <polygon
              points="44,12 50,2 56,12"
              fill={flyingToken ? '#2563eb' : '#d6d3d1'}
            />
          </svg>

          {/* Flying Token Pill moving smoothly from Right (84%) to Left (14%) */}
          <AnimatePresence>
            {flyingToken && (
              <motion.div
                key={flyingToken.key}
                initial={{ left: '84%', top: '-18px', scale: 1.1, opacity: 1 }}
                animate={{
                  left: ['84%', '50%', '18%'],
                  top: ['-18px', '10px', '-24px'],
                  scale: [1.1, 1.25, 0.95],
                  opacity: [1, 1, 0.95],
                }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.66, ease: 'easeInOut' }}
                className="absolute z-20 -translate-x-1/2 pointer-events-none"
              >
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 text-white text-xl font-black shadow-lg ring-4 ring-blue-200/80">
                  {flyingToken.char}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Status Pill */}
          <div className="relative z-10">
            {flyingToken ? (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600 text-white text-xs sm:text-sm font-bold shadow-sm">
                <CornerDownLeft className="w-4 h-4" />
                <span>把「{flyingToken.char}」移到左邊變成下一次的輸入！</span>
              </div>
            ) : step > 0 && !isFinished ? (
              <motion.div
                key={`loop-${step}`}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs sm:text-sm font-semibold text-blue-800"
              >
                <CornerDownLeft className="w-4 h-4 text-blue-600" />
                <span>
                  按「下一步」看「<strong>{currentOutput}</strong>」移到左邊加入 Input，再跑一次黑盒子！
                </span>
              </motion.div>
            ) : isFinished ? (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-800">
                ✨ 完整生成結果：「{completedChars.join('')}」
              </div>
            ) : (
              <div className="text-xs sm:text-sm text-stone-400">
                ↻ 每次輸出都會移回左邊接在 Input 後面，重複直到吐出「停止符號」
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Round-by-round History Log */}
      {step > 0 && (
        <div className="mt-4 rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2.5">
            文字接龍執行紀錄（已呼叫黑盒子 {step} 次）
          </div>
          <div className="space-y-1.5 font-mono text-xs sm:text-sm">
            {Array.from({ length: step }).map((_, i) => {
              const roundInput = [
                ...preset.promptChars,
                ...preset.generatedChars.slice(0, i),
              ].join('')
              const roundOut = preset.generatedChars[i]
              const isCurrent = i === step - 1
              return (
                <div
                  key={i}
                  className={`flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg ${
                    isCurrent ? 'bg-blue-50/80 text-stone-900 font-bold' : 'text-stone-500'
                  }`}
                >
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-stone-200/80 text-stone-700">
                    第 {i + 1} 次
                  </span>
                  <span>「{roundInput}」</span>
                  <span className="text-stone-400">→</span>
                  {roundOut === '<EOS>' ? (
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">
                      &lt;停止符號&gt;（結束）
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                      {roundOut}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </InteractiveCard>
  )
}
