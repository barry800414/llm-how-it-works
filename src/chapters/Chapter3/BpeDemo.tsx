import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, CheckCircle2 } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { StepperControls } from '../../components/ui/StepperControls'

interface BpeStep {
  title: string
  description: string
  mergedPair: [string, string] | null
  mergedResult: string | null
  pairCount: number | null
  corpus: { tokens: string[]; count: number }[]
  newVocabAdded: string[]
  unseenDemo?: { word: string; tokens: string[] }[]
}

const BPE_STEPS: BpeStep[] = [
  {
    title: '初始狀態：全部拆成最基本的單一字母',
    description:
      '假設訓練資料裡出現了 play (4次)、player (3次)、playing (2次)、played (2次)。一開始辭典裡只有個別字母。',
    mergedPair: null,
    mergedResult: null,
    pairCount: null,
    corpus: [
      { tokens: ['p', 'l', 'a', 'y'], count: 4 },
      { tokens: ['p', 'l', 'a', 'y', 'e', 'r'], count: 3 },
      { tokens: ['p', 'l', 'a', 'y', 'i', 'n', 'g'], count: 2 },
      { tokens: ['p', 'l', 'a', 'y', 'e', 'd'], count: 2 },
    ],
    newVocabAdded: [],
  },
  {
    title: '第 1 次合併：p + l 出現最多次（11 次）→ 合併成 "pl"',
    description:
      '掃描所有相鄰組合，發現 (p, l) 一共出現 4+3+2+2 = 11 次！把它們合併成一個新 Token "pl" 放進辭典。',
    mergedPair: ['p', 'l'],
    mergedResult: 'pl',
    pairCount: 11,
    corpus: [
      { tokens: ['pl', 'a', 'y'], count: 4 },
      { tokens: ['pl', 'a', 'y', 'e', 'r'], count: 3 },
      { tokens: ['pl', 'a', 'y', 'i', 'n', 'g'], count: 2 },
      { tokens: ['pl', 'a', 'y', 'e', 'd'], count: 2 },
    ],
    newVocabAdded: ['pl'],
  },
  {
    title: '第 2 次合併：pl + a 出現 11 次 → 合併成 "pla"',
    description:
      '重複同樣的步驟：現在相鄰出現最頻繁的是 (pl, a)，共 11 次 → 合併成 "pla"。',
    mergedPair: ['pl', 'a'],
    mergedResult: 'pla',
    pairCount: 11,
    corpus: [
      { tokens: ['pla', 'y'], count: 4 },
      { tokens: ['pla', 'y', 'e', 'r'], count: 3 },
      { tokens: ['pla', 'y', 'i', 'n', 'g'], count: 2 },
      { tokens: ['pla', 'y', 'e', 'd'], count: 2 },
    ],
    newVocabAdded: ['pl', 'pla'],
  },
  {
    title: '第 3 次合併：pla + y 出現 11 次 → 合併成完整字根 "play"！',
    description:
      '常用字根 "play" 自動被電腦學出來了！不用人工教文法，單靠統計頻率就抓出有意義的片段。',
    mergedPair: ['pla', 'y'],
    mergedResult: 'play',
    pairCount: 11,
    corpus: [
      { tokens: ['play'], count: 4 },
      { tokens: ['play', 'e', 'r'], count: 3 },
      { tokens: ['play', 'i', 'n', 'g'], count: 2 },
      { tokens: ['play', 'e', 'd'], count: 2 },
    ],
    newVocabAdded: ['pl', 'pla', 'play'],
  },
  {
    title: '繼續合併常見字尾："er"、"ing"、"ed"',
    description:
      '再多跑幾輪後，常見字尾 (e, r) → "er"、(i, n, g) → "ing"、(e, d) → "ed" 也都會變成獨立 Token！',
    mergedPair: ['e', 'r'],
    mergedResult: 'er / ing / ed',
    pairCount: null,
    corpus: [
      { tokens: ['play'], count: 4 },
      { tokens: ['play', 'er'], count: 3 },
      { tokens: ['play', 'ing'], count: 2 },
      { tokens: ['play', 'ed'], count: 2 },
    ],
    newVocabAdded: ['pl', 'pla', 'play', 'er', 'ing', 'ed'],
  },
  {
    title: '實戰威力：遇到從沒見過的新單字，也能輕鬆切分！',
    description:
      '因為辭典裡同時保有「常見字根 / 字尾」與「單一字母」，就算遇到全新生字也完全不會變成 <UNK>！',
    mergedPair: null,
    mergedResult: null,
    pairCount: null,
    corpus: [
      { tokens: ['play'], count: 4 },
      { tokens: ['play', 'er'], count: 3 },
      { tokens: ['play', 'ing'], count: 2 },
      { tokens: ['play', 'ed'], count: 2 },
    ],
    newVocabAdded: ['pl', 'pla', 'play', 'er', 'ing', 'ed'],
    unseenDemo: [
      { word: 'replaying', tokens: ['r', 'e', 'play', 'ing'] },
      { word: 'playful', tokens: ['play', 'f', 'u', 'l'] },
      { word: 'unplayed', tokens: ['u', 'n', 'play', 'ed'] },
    ],
  },
]

const BASE_CHARS = ['a', 'd', 'e', 'g', 'i', 'l', 'n', 'p', 'r', 'y']

export function BpeDemo() {
  const [step, setStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const maxStep = BPE_STEPS.length - 1
  const current = BPE_STEPS[step]

  useEffect(() => {
    if (!isPlaying) return
    if (step >= maxStep) {
      setIsPlaying(false)
      return
    }
    const timer = window.setTimeout(() => {
      setStep((s) => Math.min(maxStep, s + 1))
    }, 1700)
    return () => window.clearTimeout(timer)
  }, [isPlaying, step, maxStep])

  const handleReset = () => {
    setIsPlaying(false)
    setStep(0)
  }

  return (
    <InteractiveCard onReset={handleReset}>
      <div className="mb-5">
        <StepperControls
          currentStep={step}
          totalSteps={BPE_STEPS.length}
          isPlaying={isPlaying}
          onTogglePlay={() => {
            if (step >= maxStep) {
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
            setStep((s) => Math.min(maxStep, s + 1))
          }}
          onReset={handleReset}
          onJumpTo={(idx) => {
            setIsPlaying(false)
            setStep(idx)
          }}
          stepLabel={`步驟 ${step + 1} / ${BPE_STEPS.length}`}
        />
      </div>

      {/* Step Explanation Banner */}
      <div className="mb-5 rounded-xl bg-blue-50/70 border border-blue-200/80 p-4">
        <div className="font-bold text-blue-950 text-sm sm:text-base flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          {current.title}
        </div>
        <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
          {current.description}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Corpus tokens evolving */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5 space-y-3">
          <div className="text-xs font-bold text-stone-500 uppercase tracking-wider">
            訓練語料目前的切分狀態
          </div>
          <div className="space-y-2.5">
            {current.corpus.map((row, rIdx) => (
              <div
                key={rIdx}
                className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl border border-stone-200/90 px-3.5 py-2.5"
              >
                <div className="flex flex-wrap items-center gap-1.5 font-mono">
                  {row.tokens.map((tok, tIdx) => {
                    const isNewlyMerged =
                      (current.mergedResult && tok === current.mergedResult) ||
                      (step === 4 && ['er', 'ing', 'ed'].includes(tok))
                    const isWordRoot = tok === 'play'
                    return (
                      <motion.span
                        key={`${step}-${rIdx}-${tIdx}-${tok}`}
                        initial={isNewlyMerged ? { scale: 1.2 } : false}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                        className={`px-2.5 py-1 rounded-lg text-sm font-bold border ${
                          isNewlyMerged
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : isWordRoot
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-stone-100 text-stone-700 border-stone-200'
                        }`}
                      >
                        {tok}
                      </motion.span>
                    )
                  })}
                </div>
                <span className="text-xs font-mono text-stone-400">
                  出現 {row.count} 次
                </span>
              </div>
            ))}
          </div>

          {/* Unseen word showcase on final step */}
          {current.unseenDemo && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 pt-4 border-t border-dashed border-stone-300 space-y-2.5"
            >
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                面對從沒看過的全新單字，BPE 怎麼切？
              </div>
              {current.unseenDemo.map((item) => (
                <div
                  key={item.word}
                  className="flex flex-wrap items-center gap-2 bg-emerald-50/70 border border-emerald-200 rounded-xl px-3.5 py-2 font-mono text-sm"
                >
                  <span className="font-bold text-stone-800 min-w-[92px]">
                    {item.word}
                  </span>
                  <span className="text-stone-400">→</span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tokens.map((t, i) => (
                      <span
                        key={i}
                        className={`px-2 py-0.5 rounded-md font-bold border ${
                          t.length > 1
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-stone-700 border-stone-300'
                        }`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Right: Evolving BPE Vocabulary */}
        <div className="lg:col-span-5 rounded-xl border border-stone-200 bg-white p-4 space-y-4">
          <div>
            <div className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
              基礎字母表（永遠保底，不怕生字）
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-xs">
              {BASE_CHARS.map((ch) => (
                <span
                  key={ch}
                  className="px-2 py-1 rounded-md bg-stone-100 border border-stone-200 text-stone-600 font-semibold"
                >
                  {ch}
                </span>
              ))}
              <span className="px-2 py-1 text-stone-400">⋯ a–z</span>
            </div>
          </div>

          <div className="pt-3 border-t border-stone-100">
            <div className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-2">
              BPE 新學到的子詞（Subword Tokens）
            </div>
            {current.newVocabAdded.length === 0 ? (
              <div className="text-xs text-stone-400 py-4 text-center bg-stone-50 rounded-lg border border-dashed border-stone-200">
                尚未合併任何新組合（按「下一步」開始）
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 font-mono text-sm">
                {current.newVocabAdded.map((tok, idx) => {
                  const isLatest =
                    idx === current.newVocabAdded.length - 1 ||
                    (step === 4 && ['er', 'ing', 'ed'].includes(tok))
                  return (
                    <motion.span
                      key={tok}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`px-3 py-1 rounded-lg font-bold border ${
                        isLatest
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                      }`}
                    >
                      {tok}
                    </motion.span>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </InteractiveCard>
  )
}
