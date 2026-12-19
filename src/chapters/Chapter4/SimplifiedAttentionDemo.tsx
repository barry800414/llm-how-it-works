import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowDown, ArrowRight, Lock, Sparkles, CheckCircle2 } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { StepperControls } from '../../components/ui/StepperControls'

interface ShortToken {
  idx: number
  code: string // A..D
  word: string
  id: number // real GPT-2 token IDs
  vec: [number, number]
}

const TOKENS: ShortToken[] = [
  { idx: 0, code: 'A', word: 'The', id: 464, vec: [0.1, -0.2] },
  { idx: 1, code: 'B', word: 'cat', id: 3797, vec: [0.8, 0.4] },
  { idx: 2, code: 'C', word: 'ate', id: 15063, vec: [0.5, 0.9] },
  { idx: 3, code: 'D', word: 'fish', id: 5916, vec: [0.9, 0.7] },
]

function fmt(v: number) {
  return (v >= 0 ? '+' : '') + v.toFixed(2)
}

function fmt1(v: number) {
  return (v >= 0 ? '+' : '') + v.toFixed(1)
}

function computeAttentionForTarget(targetIdx: number) {
  const numActive = targetIdx + 1
  const targetToken = TOKENS[targetIdx]
  const activeTokens = TOKENS.slice(0, numActive)
  const rawScores = activeTokens.map(
    (t) => targetToken.vec[0] * t.vec[0] + targetToken.vec[1] * t.vec[1]
  )
  const exps = rawScores.map((s) => Math.exp(s))
  const sumExp = exps.reduce((a, b) => a + b, 0)
  const weights = exps.map((e) => e / sumExp)
  const weightedVecs: [number, number][] = activeTokens.map((t, i) => [
    weights[i] * t.vec[0],
    weights[i] * t.vec[1],
  ])
  const ctxX = weightedVecs.reduce((acc, v) => acc + v[0], 0)
  const ctxY = weightedVecs.reduce((acc, v) => acc + v[1], 0)
  return {
    rawScores,
    weights,
    weightedVecs,
    context: [ctxX, ctxY] as [number, number],
  }
}

const ALL_TOKEN_RESULTS = TOKENS.map((_, idx) => computeAttentionForTarget(idx))

type StepPhase = 'intro' | 'pair' | 'softmax' | 'multiply' | 'sum'

interface TimelineFrame {
  targetIdx: number // 0..3
  phase: StepPhase
  pairIdx?: number // 0..targetIdx when phase === 'pair'
  // How many previous tokens ALREADY have their Context permanently stored before this frame
  persistedBefore: number
}

function buildSingleTimeline(targetIdx: number): TimelineFrame[] {
  const frames: TimelineFrame[] = [
    { targetIdx, phase: 'intro', persistedBefore: 0 },
  ]
  for (let p = 0; p <= targetIdx; p++) {
    frames.push({ targetIdx, phase: 'pair', pairIdx: p, persistedBefore: 0 })
  }
  frames.push({ targetIdx, phase: 'softmax', persistedBefore: 0 })
  frames.push({ targetIdx, phase: 'multiply', persistedBefore: 0 })
  frames.push({ targetIdx, phase: 'sum', persistedBefore: 0 })
  return frames
}

function buildAllTimeline(): TimelineFrame[] {
  const frames: TimelineFrame[] = [
    { targetIdx: 0, phase: 'intro', persistedBefore: 0 },
  ]
  for (let t = 0; t < TOKENS.length; t++) {
    for (let p = 0; p <= t; p++) {
      frames.push({ targetIdx: t, phase: 'pair', pairIdx: p, persistedBefore: t })
    }
    frames.push({ targetIdx: t, phase: 'softmax', persistedBefore: t })
    frames.push({ targetIdx: t, phase: 'multiply', persistedBefore: t })
    frames.push({ targetIdx: t, phase: 'sum', persistedBefore: t })
  }
  return frames
}

const TIMELINES: Record<'ate' | 'fish' | 'all', TimelineFrame[]> = {
  ate: buildSingleTimeline(2),
  fish: buildSingleTimeline(3),
  all: buildAllTimeline(),
}

// Quick jump indices for the 4 token rounds in 'all' mode
const ALL_ROUND_START_IDX = TOKENS.map((_, t) =>
  TIMELINES.all.findIndex((f) => f.targetIdx === t && f.phase === 'pair' && f.pairIdx === 0)
)

function ColumnVector({
  values,
  digits = 1,
  highlight = false,
  accent = 'violet',
}: {
  values: [number, number]
  digits?: 1 | 2
  highlight?: boolean
  accent?: 'violet' | 'blue' | 'amber' | 'emerald' | 'rose'
}) {
  const styles = {
    violet: highlight
      ? 'bg-violet-600 text-white border-violet-600'
      : 'bg-violet-50 text-violet-900 border-violet-200',
    blue: highlight
      ? 'bg-blue-600 text-white border-blue-600'
      : 'bg-blue-50 text-blue-900 border-blue-200',
    amber: highlight
      ? 'bg-amber-500 text-white border-amber-500'
      : 'bg-amber-50 text-amber-900 border-amber-300',
    emerald: highlight
      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
      : 'bg-emerald-50 text-emerald-900 border-emerald-300',
    rose: highlight
      ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
      : 'bg-rose-50 text-rose-900 border-rose-300',
  }[accent]

  const formatFn = digits === 2 ? fmt : fmt1
  return (
    <div
      className={`inline-flex flex-col items-center justify-center font-mono text-xs sm:text-sm font-bold rounded-lg border-x-2 border-y px-3 py-1.5 leading-snug transition-colors ${styles}`}
    >
      <span>{formatFn(values[0])}</span>
      <span>{formatFn(values[1])}</span>
    </div>
  )
}

type DemoTab = 'ate' | 'fish' | 'all'

export function SimplifiedAttentionDemo() {
  const [activeTab, setActiveTab] = useState<DemoTab>('ate')
  const [step, setStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [mergeReplayKey, setMergeReplayKey] = useState(0)
  const [mergeLanded, setMergeLanded] = useState(false)

  const timeline = TIMELINES[activeTab]
  const totalSteps = timeline.length
  const frame = timeline[Math.min(step, totalSteps - 1)]

  const { targetIdx, phase, pairIdx, persistedBefore } = frame
  const targetToken = TOKENS[targetIdx]
  const numActive = targetIdx + 1
  const calc = ALL_TOKEN_RESULTS[targetIdx]

  const isSumPhase = phase === 'sum'
  const isMultiplyOrSum = phase === 'multiply' || phase === 'sum'
  const isSoftmaxOrLater = phase === 'softmax' || phase === 'multiply' || phase === 'sum'
  const activePairIdx = phase === 'pair' && pairIdx !== undefined ? pairIdx : null
  const activePairToken = activePairIdx !== null ? TOKENS[activePairIdx] : null

  // Auto-play loop (slightly extra pause on 'sum' frames so the fly-in merge finishes cleanly!)
  useEffect(() => {
    if (!isPlaying) return
    if (step >= totalSteps - 1) {
      setIsPlaying(false)
      return
    }
    const delayMs = isSumPhase ? targetIdx * 140 + 1650 : activeTab === 'all' ? 1150 : 1450
    const timer = window.setTimeout(() => setStep((s) => s + 1), delayMs)
    return () => window.clearTimeout(timer)
  }, [isPlaying, step, totalSteps, isSumPhase, targetIdx, activeTab])

  // Landing timer for fly-in merge animation whenever we enter a 'sum' frame
  useEffect(() => {
    if (!isSumPhase) {
      setMergeLanded(false)
      return
    }
    setMergeLanded(false)
    const arriveMs = targetIdx * 140 + 880
    const timer = window.setTimeout(() => setMergeLanded(true), arriveMs)
    return () => window.clearTimeout(timer)
  }, [isSumPhase, targetIdx, step, mergeReplayKey])

  const currentStepMeta = useMemo(() => {
    const roundPrefix =
      activeTab === 'all' ? `[第 ${targetIdx + 1} 輪 · "${targetToken.word}"] ` : ''

    if (phase === 'intro') {
      return {
        title:
          activeTab === 'all'
            ? '準備開始：依序幫 4 個字全部跑完每一個小步驟（並保留全部 Context 向量）'
            : `步驟 1：把 4 個英文字轉成 Token ID 與直欄向量（這次先算第 ${targetIdx + 1} 個字 "${targetToken.word}"）`,
        desc:
          activeTab === 'all'
            ? '按「播放」或「下一步」，會從 "The" → "cat" → "ate" → "fish" 一一跑完內積、Softmax、乘權重、飛入相加，並且把每個算出來的 Context 向量永久留在卡片最底端！'
            : targetIdx === 2
              ? '先聚焦在第 3 個字 "ate"（Token C）：它只能看自己以及前面的 "The"、"cat"，後面的 "fish" 還沒出現、不能偷看！'
              : '下一輪換第 4 個字 "fish"（Token D）做完全一樣的事！這次前面 3 個字加上自己全部都能納入計算。',
      }
    }
    if (phase === 'pair' && activePairToken && activePairIdx !== null) {
      const isSelf = activePairIdx === targetIdx
      return {
        title: `${roundPrefix}算第 ${activePairIdx + 1} 組 Pair — "${targetToken.word}" · "${activePairToken.word}"${isSelf ? '（包含自己！）' : ''}`,
        desc: isSelf
          ? `把 "${targetToken.word}" 跟自己做內積，讓模型決定要保留多少原本自己的語意！`
          : `把 "${targetToken.word}" 的向量與 "${activePairToken.word}" 的向量做內積，算出相關分數。`,
      }
    }
    if (phase === 'softmax') {
      return {
        title: `${roundPrefix}Softmax 把這 ${numActive} 個分數轉成總和 100% 的權重`,
        desc: '經過 Softmax（eˢ / Σeˢ）後，每個 Token 都分到一個 0%～100% 的注意力權重，且加總剛好為 100%！',
      }
    }
    if (phase === 'multiply') {
      return {
        title: `${roundPrefix}各卡片「原向量 × 權重」，算出各自貢獻的新向量！`,
        desc: '原本的向量乘上各自的百分比權重，權重越高的詞保留越多數值，無關的詞會被大幅縮小！',
      }
    }
    return {
      title: `${roundPrefix}向量飛入 "${targetToken.word}" 底下相加 → 產出 Context("${targetToken.word}")！`,
      desc:
        activeTab === 'all' && targetIdx < TOKENS.length - 1
          ? `Context("${targetToken.word}") 會永久保留在卡片底端，下一步繼續算下一個字 "${TOKENS[targetIdx + 1].word}"！`
          : activeTab === 'all'
            ? '全部 4 個字都算完了！4 個原始向量進去 → 4 個融合上文的新 Context 向量完整保留在底下！'
            : targetIdx === 2
              ? '前面幾個加權後的向量（包含自己！）匯聚相加，變成全新的 Context("ate") 向量！'
              : '4 個加權後的向量匯聚相加，直接產出融合完整句意的新向量 Context("fish")！',
    }
  }, [activeTab, phase, targetIdx, targetToken, activePairToken, activePairIdx, numActive])

  const handleSwitchTab = (next: DemoTab) => {
    setIsPlaying(false)
    setActiveTab(next)
    setStep(0)
  }

  const handleReset = () => {
    setIsPlaying(false)
    setStep(0)
  }

  return (
    <InteractiveCard onReset={handleReset}>
      {/* 3-Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="inline-flex flex-wrap p-1 rounded-xl bg-stone-100 border border-stone-200 text-xs sm:text-sm gap-1">
          <button
            type="button"
            onClick={() => handleSwitchTab('ate')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'ate'
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            這輪查詢：第 3 個字 "ate"
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('fish')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'fish'
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            下一輪：換第 4 個字 "fish"
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'all'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            全部跑一次（含所有小步驟＋保留 Context）
          </button>
        </div>
      </div>

      {/* Round Quick-Jump Strip (only in 'all' tab) */}
      {activeTab === 'all' && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-stone-500">輪次進度：</span>
          {TOKENS.map((t, tIdx) => {
            const done =
              tIdx < persistedBefore || (tIdx === targetIdx && isSumPhase && mergeLanded)
            const current = phase !== 'intro' && tIdx === targetIdx
            return (
              <button
                key={`round-pill-${t.code}`}
                type="button"
                onClick={() => {
                  setIsPlaying(false)
                  setStep(ALL_ROUND_START_IDX[tIdx])
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  current
                    ? 'bg-amber-500 text-white border-amber-500 shadow-2xs'
                    : done
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-50'
                }`}
              >
                {done && !current && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                <span>
                  {tIdx + 1}. "{t.word}"
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Stepper Toolbar */}
      <div className="mb-5">
        <StepperControls
          currentStep={step}
          totalSteps={totalSteps}
          isPlaying={isPlaying}
          onTogglePlay={() => {
            if (step >= totalSteps - 1) {
              setStep(0)
              setIsPlaying(true)
            } else {
              setIsPlaying((p) => !p)
            }
          }}
          onPrev={() => {
            setIsPlaying(false)
            setStep((s) => Math.max(0, s - 1))
          }}
          onNext={() => {
            setIsPlaying(false)
            setStep((s) => Math.min(totalSteps - 1, s + 1))
          }}
          onReset={handleReset}
          onJumpTo={(idx) => {
            setIsPlaying(false)
            setStep(idx)
          }}
          stepLabel={`步驟 ${step + 1} / ${totalSteps}`}
        />
      </div>

      {/* Step Explanation */}
      <div
        className={`mb-5 rounded-xl border px-4 py-3 ${
          activeTab === 'all'
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-blue-50/70 border-blue-200'
        }`}
      >
        <div className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-2">
          <Sparkles
            className={`w-4 h-4 shrink-0 ${
              activeTab === 'all' ? 'text-emerald-600' : 'text-blue-600'
            }`}
          />
          <span>{currentStepMeta.title}</span>
        </div>
        <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
          {currentStepMeta.desc}
        </p>
      </div>

      {/* 4-Token Cards (Unified renderer for all 3 tabs! Isolated stacking context z-0 so cards stay strictly below sticky TopBar z-40) */}
      <div className="overflow-x-auto pb-2 relative z-0">
        <div className="grid grid-cols-4 gap-3 min-w-[600px] overflow-visible">
          {TOKENS.map((t, idx) => {
            const isIntroAll = activeTab === 'all' && phase === 'intro'
            const isFuture = !isIntroAll && idx > targetIdx
            const isTarget = !isIntroAll && idx === targetIdx
            const isCurrentPartner = activePairIdx === idx
            const isInActivePair =
              activePairIdx !== null && (idx === activePairIdx || isTarget)
            const isDimmed = isFuture || (activePairIdx !== null && !isInActivePair)

            // Score is revealed if we've reached or passed pair idx in the current round
            const scoreRevealed =
              !isIntroAll &&
              !isFuture &&
              (isSoftmaxOrLater || (activePairIdx !== null && idx <= activePairIdx))

            const score = !isFuture ? calc.rawScores[idx] : 0
            const pct = !isFuture ? Math.round(calc.weights[idx] * 100) : 0
            const weightedVec = !isFuture ? calc.weightedVecs[idx] : ([0, 0] as [number, number])

            // Has this card's OWN Context vector already been permanently computed in an earlier round?
            const hasPersistedContext = activeTab === 'all' && idx < persistedBefore
            const showTargetLandingBox = isSumPhase && isTarget
            const showBottomContextSlot =
              activeTab === 'all' || showTargetLandingBox

            return (
              <motion.div
                key={`${activeTab}-${t.code}`}
                animate={{ opacity: isFuture ? 0.45 : isDimmed ? 0.38 : 1 }}
                transition={{ duration: 0.2 }}
                style={{ zIndex: isFuture ? 1 : 10 - idx }}
                className={`rounded-2xl border-2 p-3.5 flex flex-col items-center text-center transition-colors relative ${
                  isFuture
                    ? 'border-dashed border-stone-300 bg-stone-50/70'
                    : isCurrentPartner
                      ? 'border-blue-500 bg-blue-50/60 shadow-sm'
                      : isTarget
                        ? 'border-amber-400 bg-amber-50/40 shadow-2xs'
                        : hasPersistedContext
                          ? 'border-emerald-300 bg-white'
                          : 'border-stone-200 bg-white'
                }`}
              >
                {/* Top Label */}
                <div className="flex items-center justify-center gap-1 mb-1.5 min-h-[22px]">
                  <span className="font-mono text-[11px] font-bold text-stone-500">
                    Token {t.code}
                  </span>
                  {isTarget && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-stone-900">
                      本次查詢
                    </span>
                  )}
                  {hasPersistedContext && !isTarget && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  )}
                  {isFuture && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-200 text-stone-600">
                      <Lock className="w-2.5 h-2.5" /> 未來
                    </span>
                  )}
                </div>

                {/* Word */}
                <div
                  className={`px-3.5 h-11 rounded-xl font-mono text-base sm:text-lg font-black flex items-center justify-center shadow-2xs ${
                    isFuture
                      ? 'bg-stone-300 text-stone-600'
                      : isTarget
                        ? 'bg-amber-500 text-white'
                        : isCurrentPartner
                          ? 'bg-blue-600 text-white'
                          : 'bg-stone-900 text-white'
                  }`}
                >
                  {t.word}
                </div>

                <ArrowDown className="w-3.5 h-3.5 text-stone-300 my-1" />

                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-stone-700">
                  #{t.id}
                </span>

                <ArrowDown className="w-3.5 h-3.5 text-stone-300 my-1" />

                {/* Original Column Vector */}
                <div className="text-[10px] font-mono text-stone-400 mb-1">
                  v_{t.code}
                </div>
                <ColumnVector
                  values={t.vec}
                  highlight={isInActivePair}
                  accent={isTarget ? 'amber' : isCurrentPartner ? 'blue' : 'violet'}
                />

                {/* Middle Working Area (Dot Product -> Softmax -> Weighted Multiply) */}
                <div className="w-full flex-1 flex flex-col items-center">
                  {isFuture ? (
                    <div className="w-full mt-3 pt-3 border-t border-dashed border-stone-300 text-[11px] text-stone-500 leading-snug">
                      還沒出現的字
                      <br />
                      不參與這輪計算
                    </div>
                  ) : isIntroAll ? (
                    <div className="w-full mt-3 pt-3 border-t border-dashed border-stone-200 text-[11px] text-stone-400">
                      等待第 1 輪開始
                    </div>
                  ) : (
                    <>
                      {/* Dot Product Score Slot (dims once we move on to multiply / sum steps) */}
                      <div
                        className={`w-full mt-3 pt-2.5 border-t border-dashed border-stone-200 transition-opacity ${
                          isMultiplyOrSum ? 'opacity-30' : 'opacity-100'
                        }`}
                      >
                        <div className="text-[10px] font-mono text-stone-400 mb-1">
                          v_{targetToken.code} · v_{t.code}
                        </div>
                        {scoreRevealed ? (
                          <motion.div
                            key={`sc-${targetIdx}-${t.code}`}
                            initial={{ scale: 0.78, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className={`font-mono text-xs sm:text-sm font-black py-1 rounded-lg ${
                              isCurrentPartner
                                ? 'bg-blue-600 text-white'
                                : 'bg-stone-100 text-stone-800 border border-stone-200'
                            }`}
                          >
                            {fmt(score)}
                          </motion.div>
                        ) : (
                          <div className="font-mono text-xs text-stone-300 py-1 rounded-lg bg-stone-50 border border-dashed border-stone-200">
                            待計算
                          </div>
                        )}
                      </div>

                      {/* Softmax Weight (clean centered text) */}
                      {isSoftmaxOrLater && (
                        <motion.div
                          key={`wt-${targetIdx}-${t.code}`}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="w-full mt-2.5"
                        >
                          <div className="text-center text-sm sm:text-base font-extrabold text-blue-700 font-mono bg-blue-50/80 border border-blue-200 rounded-lg py-1">
                            <span className="font-sans mr-1">權重</span>
                            {pct}%
                          </div>
                        </motion.div>
                      )}

                      {/* Multiply Step + Flying Clone */}
                      {isMultiplyOrSum && (
                        <motion.div
                          key={`mul-${targetIdx}-${t.code}`}
                          initial={{ opacity: 0, scale: 0.85, y: -6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                          className="w-full mt-3 pt-2.5 border-t border-dashed border-blue-200 flex flex-col items-center relative"
                        >
                          <div className="text-xs sm:text-sm font-mono font-extrabold text-blue-700 mb-2">
                            {pct}% × v_{t.code} ↓
                          </div>

                          <div className={isSumPhase ? 'opacity-30 transition-opacity duration-500' : ''}>
                            <ColumnVector
                              values={weightedVec}
                              digits={2}
                              highlight={phase === 'multiply'}
                              accent="emerald"
                            />
                          </div>

                          {/* Flying clone for ALL active tokens (including self sliding down!) */}
                          {isSumPhase && !mergeLanded && (
                            <motion.div
                              key={`fly-${activeTab}-${targetIdx}-${t.code}-${step}-${mergeReplayKey}`}
                              initial={{ x: '0%', y: 0, scale: 1 }}
                              animate={{
                                x: isTarget ? '0%' : ['0%', `${(targetIdx - idx) * 118}%`],
                                y: isTarget ? [0, 102] : [0, -14, 102],
                                scale: [1, 1.05, 0.96],
                              }}
                              transition={{
                                duration: 0.85,
                                delay: idx * 0.14,
                                ease: 'easeInOut',
                              }}
                              className="absolute left-0 right-0 top-9 z-30 flex justify-center pointer-events-none drop-shadow-lg"
                            >
                              <ColumnVector
                                values={weightedVec}
                                digits={2}
                                highlight
                                accent={isTarget ? 'amber' : 'emerald'}
                              />
                            </motion.div>
                          )}
                        </motion.div>
                      )}
                    </>
                  )}
                </div>

                {/* Persistent / Landing Context Vector Box at Bottom of Card (Rose theme matching 4.e!) */}
                {showBottomContextSlot && (
                  <div
                    className={`w-full mt-3 pt-3 rounded-xl px-2 pb-2.5 min-h-[112px] flex flex-col items-center justify-center relative z-10 transition-colors ${
                      showTargetLandingBox || hasPersistedContext
                        ? 'border-t-2 border-rose-400 bg-rose-50/90'
                        : 'border-t border-dashed border-stone-200 bg-stone-50/60'
                    }`}
                  >
                    {showTargetLandingBox ? (
                      <AnimatePresence mode="wait">
                        {!mergeLanded ? (
                          <motion.div
                            key="landing-slot"
                            initial={{ opacity: 0.6 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center gap-1.5"
                          >
                            <div className="text-xs font-extrabold text-rose-700">
                              ＋ 向量飛入相加中...
                            </div>
                            <div className="w-16 h-12 rounded-lg border-2 border-dashed border-rose-400 bg-white/70 flex items-center justify-center font-mono text-lg font-black text-rose-500 animate-pulse">
                              +
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key={`ctx-${targetIdx}-${step}-${mergeReplayKey}`}
                            initial={{ scale: 0.78, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                              type: 'spring',
                              stiffness: 340,
                              damping: 20,
                            }}
                            className="flex flex-col items-center"
                          >
                            <div className="text-xs font-extrabold text-rose-800 mb-1">
                              ＋ 匯聚相加完成！
                            </div>
                            <div className="text-[11px] font-mono font-bold text-rose-700 mb-1.5">
                              Context("{targetToken.word}")
                            </div>
                            <ColumnVector
                              values={calc.context}
                              digits={2}
                              highlight
                              accent="rose"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    ) : hasPersistedContext ? (
                      <div className="flex flex-col items-center">
                        <div className="text-[10px] font-bold text-rose-700 mb-0.5">
                          已保留 ✓
                        </div>
                        <div className="text-[11px] font-mono font-bold text-rose-800 mb-1.5">
                          Context("{t.word}")
                        </div>
                        <ColumnVector
                          values={ALL_TOKEN_RESULTS[idx].context}
                          digits={2}
                          highlight={false}
                          accent="rose"
                        />
                      </div>
                    ) : (
                      <span className="text-[11px] text-stone-400 font-mono">
                        Context("{t.word}")
                        <br />
                        尚未算出
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Live Pair Arithmetic Box */}
      {activePairToken && activePairIdx !== null && (
        <motion.div
          key={`pair-${activeTab}-${targetIdx}-${activePairIdx}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-xl bg-stone-900 text-stone-100 p-4 font-mono text-xs sm:text-sm space-y-1"
        >
          <div className="font-sans text-xs font-bold text-blue-300">
            第 {activePairIdx + 1} / {numActive} 組 Pair："{targetToken.word}" (Token{' '}
            {targetToken.code}) · "{activePairToken.word}" (Token {activePairToken.code}
            {activePairIdx === targetIdx ? ' — 自己！' : ''})
          </div>
          <div className="text-stone-300">
            v_{targetToken.code} · v_{activePairToken.code} = ({fmt1(targetToken.vec[0])} ×{' '}
            {fmt1(activePairToken.vec[0])}) + ({fmt1(targetToken.vec[1])} ×{' '}
            {fmt1(activePairToken.vec[1])}) ={' '}
            <strong className="text-emerald-400 text-base">
              {fmt(calc.rawScores[activePairIdx])}
            </strong>
          </div>
        </motion.div>
      )}

      {/* Complete Step-by-Step Numerical Calculation on Sum Frame */}
      {isSumPhase && (
        <motion.div
          key={`full-calc-${activeTab}-${targetIdx}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-xl bg-stone-900 text-stone-100 p-4 sm:p-5 font-mono text-xs sm:text-sm space-y-2"
        >
          <div className="font-sans text-xs font-bold text-emerald-300 uppercase tracking-wider">
            完整版加權相加計算式（包含 "{targetToken.word}" 自己！）
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {TOKENS.slice(0, numActive).map((t, i) => (
              <div key={t.code} className="inline-flex items-center gap-1.5">
                {i > 0 && <span className="text-stone-400 font-bold">+</span>}
                <div className="flex flex-col items-center">
                  <span className="text-[10px] text-stone-400 font-sans mb-0.5">
                    {t.word} ({Math.round(calc.weights[i] * 100)}%)
                  </span>
                  <div
                    className={`inline-flex flex-col items-center px-2 py-1 rounded border-x text-[11px] leading-tight ${
                      i === targetIdx
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-white/10 border-white/30 text-stone-100'
                    }`}
                  >
                    <span>{fmt(calc.weightedVecs[i][0])}</span>
                    <span>{fmt(calc.weightedVecs[i][1])}</span>
                  </div>
                </div>
              </div>
            ))}
            <span className="text-stone-400 font-bold text-base mx-1 mt-3">=</span>
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-rose-300 font-sans font-bold mb-0.5">
                Context("{targetToken.word}")
              </span>
              <div className="inline-flex flex-col items-center px-3 py-1 rounded-lg bg-rose-600 text-white font-black text-xs sm:text-sm leading-tight">
                <span>{fmt(calc.context[0])}</span>
                <span>{fmt(calc.context[1])}</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1 text-xs text-stone-300">
            <div>
              第 1 維：
              {calc.weightedVecs.map((v, i) => (
                <span key={i}>
                  {i > 0 ? ' + ' : ''}({fmt(v[0])})
                </span>
              ))}{' '}
              = <strong className="text-emerald-300">{fmt(calc.context[0])}</strong>
            </div>
            <div>
              第 2 維：
              {calc.weightedVecs.map((v, i) => (
                <span key={i}>
                  {i > 0 ? ' + ' : ''}({fmt(v[1])})
                </span>
              ))}{' '}
              = <strong className="text-emerald-300">{fmt(calc.context[1])}</strong>
            </div>
          </div>
        </motion.div>
      )}

      {/* Replay + Next Action Callout on Sum Frame */}
      {isSumPhase && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-xl bg-amber-50 border border-amber-300 p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="text-xs sm:text-sm text-amber-950 leading-relaxed">
            {activeTab === 'ate' ? (
              <>
                <strong>算完第 3 個字 "ate" 了！</strong> 下一輪換第 4 個字 <strong>"fish"</strong>，或切到第 3 個分頁看 4 個字全部跑一遍！
              </>
            ) : activeTab === 'fish' ? (
              <>
                <strong>第 4 個字 "fish" 也算完了！</strong> 切到右邊分頁，一次看 4 個 Token 依序全部跑完所有小步驟並保留全部 Context 向量！
              </>
            ) : targetIdx < TOKENS.length - 1 ? (
              <>
                <strong>"{targetToken.word}" 的 Context 向量已保留在底端！</strong> 按「下一步」或「播放」繼續計算下一個字 <strong>"{TOKENS[targetIdx + 1].word}"</strong>！
              </>
            ) : (
              <>
                <strong>全部 4 個 Token 都算完並保留在底端了！</strong> 4 個原向量進去 → 4 個融入上文的新 Context 向量出來！
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMergeReplayKey((k) => k + 1)}
              className="px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold text-xs sm:text-sm hover:bg-amber-100/60 transition cursor-pointer"
            >
              ↻ 重播飛入相加動畫
            </button>
            {activeTab === 'ate' && (
              <button
                type="button"
                onClick={() => handleSwitchTab('fish')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white font-bold text-xs sm:text-sm hover:bg-amber-600 transition shadow-xs cursor-pointer"
              >
                換下一個 Token："fish"
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {activeTab === 'fish' && (
              <button
                type="button"
                onClick={() => handleSwitchTab('all')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm hover:bg-emerald-700 transition shadow-xs cursor-pointer"
              >
                看全部 Token 跑一次
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </InteractiveCard>
  )
}
