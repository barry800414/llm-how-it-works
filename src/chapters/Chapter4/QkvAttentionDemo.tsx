import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Tag,
  Package,
  ArrowDown,
  ArrowRight,
  Lock,
  Sparkles,
  CheckCircle2,
} from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { StepperControls } from '../../components/ui/StepperControls'

interface QkvToken {
  idx: number
  code: string
  word: string
  x: [number, number]
  q: [number, number]
  k: [number, number]
  v: [number, number]
}

const TOKENS: QkvToken[] = [
  {
    idx: 0,
    code: 'A',
    word: 'The',
    x: [0.1, -0.2],
    q: [0.2, -0.1],
    k: [-0.2, 0.1],
    v: [0.2, -0.1],
  },
  {
    idx: 1,
    code: 'B',
    word: 'cat',
    x: [0.8, 0.4],
    q: [0.6, 0.3],
    k: [1.2, 0.8],
    v: [0.9, 0.3],
  },
  {
    idx: 2,
    code: 'C',
    word: 'ate',
    x: [0.5, 0.9],
    q: [1.1, 0.9],
    k: [0.5, 0.6],
    v: [0.4, 1.0],
  },
  {
    idx: 3,
    code: 'D',
    word: 'fish',
    x: [0.9, 0.7],
    q: [0.8, 1.0],
    k: [1.0, 0.9],
    v: [1.0, 0.8],
  },
]

function fmt(v: number) {
  return (v >= 0 ? '+' : '') + v.toFixed(2)
}

function fmt1(v: number) {
  return (v >= 0 ? '+' : '') + v.toFixed(1)
}

function computeQkvForTarget(targetIdx: number) {
  const numActive = targetIdx + 1
  const targetToken = TOKENS[targetIdx]
  const activeTokens = TOKENS.slice(0, numActive)
  const rawDots = activeTokens.map(
    (t) => targetToken.q[0] * t.k[0] + targetToken.q[1] * t.k[1]
  )
  const scaledScores = rawDots.map((d) => d / Math.SQRT2)
  const exps = scaledScores.map((s) => Math.exp(s))
  const sumExp = exps.reduce((a, b) => a + b, 0)
  const weights = exps.map((e) => e / sumExp)
  const weightedVs: [number, number][] = activeTokens.map((t, i) => [
    weights[i] * t.v[0],
    weights[i] * t.v[1],
  ])
  const ctxX = weightedVs.reduce((a, v) => a + v[0], 0)
  const ctxY = weightedVs.reduce((a, v) => a + v[1], 0)
  return {
    rawDots,
    scaledScores,
    weights,
    weightedVs,
    context: [ctxX, ctxY] as [number, number],
  }
}

const ALL_QKV_RESULTS = TOKENS.map((_, idx) => computeQkvForTarget(idx))

type QkvPhase = 'intro' | 'split' | 'pair' | 'softmax' | 'multiply' | 'sum'

interface QkvFrame {
  targetIdx: number
  phase: QkvPhase
  pairIdx?: number
  persistedBefore: number
}

function buildSingleQkvTimeline(targetIdx: number): QkvFrame[] {
  const frames: QkvFrame[] = [
    { targetIdx, phase: 'intro', persistedBefore: 0 },
    { targetIdx, phase: 'split', persistedBefore: 0 },
  ]
  for (let p = 0; p <= targetIdx; p++) {
    frames.push({ targetIdx, phase: 'pair', pairIdx: p, persistedBefore: 0 })
  }
  frames.push({ targetIdx, phase: 'softmax', persistedBefore: 0 })
  frames.push({ targetIdx, phase: 'multiply', persistedBefore: 0 })
  frames.push({ targetIdx, phase: 'sum', persistedBefore: 0 })
  return frames
}

function buildAllQkvTimeline(): QkvFrame[] {
  const frames: QkvFrame[] = [
    { targetIdx: 0, phase: 'intro', persistedBefore: 0 },
    { targetIdx: 0, phase: 'split', persistedBefore: 0 },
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

type QkvTab = 'ate' | 'fish' | 'all'

const QKV_TIMELINES: Record<QkvTab, QkvFrame[]> = {
  ate: buildSingleQkvTimeline(2),
  fish: buildSingleQkvTimeline(3),
  all: buildAllQkvTimeline(),
}

const ALL_ROUND_START_IDX = TOKENS.map((_, t) =>
  QKV_TIMELINES.all.findIndex((f) => f.targetIdx === t && f.phase === 'pair' && f.pairIdx === 0)
)

function MiniColVec({
  label,
  values,
  digits = 1,
  accent = 'stone',
  highlight = false,
  dimmed = false,
}: {
  label?: string
  values: [number, number]
  digits?: 1 | 2
  accent?: 'stone' | 'blue' | 'violet' | 'emerald' | 'amber' | 'rose'
  highlight?: boolean
  dimmed?: boolean
}) {
  const styles = {
    stone: 'bg-stone-100 text-stone-800 border-stone-300',
    blue: highlight
      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
      : 'bg-blue-50 text-blue-900 border-blue-300',
    violet: highlight
      ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
      : 'bg-violet-50 text-violet-900 border-violet-300',
    emerald: highlight
      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
      : 'bg-emerald-50 text-emerald-900 border-emerald-300',
    amber: highlight
      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
      : 'bg-amber-50 text-amber-900 border-amber-300',
    rose: highlight
      ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
      : 'bg-rose-50 text-rose-900 border-rose-300',
  }[accent]

  const fn = digits === 2 ? fmt : fmt1
  return (
    <div className={`flex flex-col items-center transition-opacity ${dimmed ? 'opacity-30' : 'opacity-100'}`}>
      {label && (
        <span className="text-[10px] font-mono font-bold text-stone-500 mb-0.5">
          {label}
        </span>
      )}
      <div
        className={`inline-flex flex-col items-center justify-center font-mono text-[11px] sm:text-xs font-bold rounded-md border-x-2 border-y px-2 py-1 leading-tight ${styles}`}
      >
        <span>{fn(values[0])}</span>
        <span>{fn(values[1])}</span>
      </div>
    </div>
  )
}

export function QkvAttentionDemo() {
  const [activeTab, setActiveTab] = useState<QkvTab>('ate')
  const [step, setStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [mergeReplayKey, setMergeReplayKey] = useState(0)
  const [mergeLanded, setMergeLanded] = useState(false)

  const timeline = QKV_TIMELINES[activeTab]
  const totalSteps = timeline.length
  const frame = timeline[Math.min(step, totalSteps - 1)]

  const { targetIdx, phase, pairIdx, persistedBefore } = frame
  const targetToken = TOKENS[targetIdx]
  const numActive = targetIdx + 1
  const calc = ALL_QKV_RESULTS[targetIdx]

  const isSplitOrLater = phase !== 'intro'
  const isPairOrLater =
    phase === 'pair' || phase === 'softmax' || phase === 'multiply' || phase === 'sum'
  const isSoftmaxOrLater = phase === 'softmax' || phase === 'multiply' || phase === 'sum'
  const isMultiplyOrSum = phase === 'multiply' || phase === 'sum'
  const isSumPhase = phase === 'sum'
  const activePairIdx = phase === 'pair' && pairIdx !== undefined ? pairIdx : null
  const activePairToken = activePairIdx !== null ? TOKENS[activePairIdx] : null

  useEffect(() => {
    if (!isPlaying) return
    if (step >= totalSteps - 1) {
      setIsPlaying(false)
      return
    }
    const delayMs = isSumPhase ? targetIdx * 140 + 1650 : activeTab === 'all' ? 1200 : 1500
    const timer = window.setTimeout(() => setStep((s) => s + 1), delayMs)
    return () => window.clearTimeout(timer)
  }, [isPlaying, step, totalSteps, isSumPhase, targetIdx, activeTab])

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

  const stepMeta = useMemo(() => {
    const roundPrefix =
      activeTab === 'all' && isPairOrLater
        ? `[第 ${targetIdx + 1} 輪 · "${targetToken.word}"] `
        : ''

    if (phase === 'intro') {
      return {
        title:
          activeTab === 'all'
            ? '完整版準備開始：4 個字依序跑完所有 Q / K / V 小步驟（保留所有 Context 向量）'
            : `步驟 1：同樣是 4 個英文字與輸入向量 x（這次查詢第 ${targetIdx + 1} 個字 "${targetToken.word}"）`,
        desc:
          activeTab === 'all'
            ? '先讓全部 4 個字產生各自的 q、k、v，接著從 "The" → "cat" → "ate" → "fish" 一一跑完配對、Softmax、乘 v 與飛入相加！'
            : '跟 4.d 完全相同的起點！每個字先拿到自己的輸入向量 x，後面的未來字一樣不能偷看。',
      }
    }
    if (phase === 'split') {
      return {
        title: '步驟 2：關鍵升級！每個字透過 W_Q、W_K、W_V 一分為三，產生 q、k、v',
        desc: '不再只用同一個向量！每個 Token 各自算出 藍色 q（想找什麼）、紫色 k（自己的標籤）、綠色 v（提供的實際內容）。',
      }
    }
    if (phase === 'pair' && activePairToken && activePairIdx !== null) {
      const isSelf = activePairIdx === targetIdx
      return {
        title: `${roundPrefix}用 "${targetToken.word}" 的藍色 q_${targetToken.code}，配對 "${activePairToken.word}" 的紫色 k_${activePairToken.code}${isSelf ? '（自己）' : ''}，再除以 √2`,
        desc:
          activePairIdx === 1 && targetIdx === 2
            ? '注意看！有了 Q 和 K 分工後，"ate" 的查詢向量可以跟 "cat" 的標籤向量配出超高分 (+1.44)，甚至比跟自己配對還高！'
            : '除以 √d_k（這裡 2 維就是 √2 ≈ 1.41）是為了避免維度很大時內積飆太高，讓後續 Softmax 保持穩定。',
      }
    }
    if (phase === 'softmax') {
      return {
        title: `${roundPrefix}Softmax 把分數轉成總和 100% 的權重`,
        desc:
          targetIdx === 2
            ? '結果出爐："ate" 把高達 58% 的注意力分配給主詞 "cat"（誰吃了？），29% 留給自己，只給冠詞 "The" 13%！'
            : `透過 Softmax 將這 ${numActive} 個分數轉為加總 100% 的注意力權重！`,
      }
    }
    if (phase === 'multiply') {
      return {
        title: `${roundPrefix}把權重乘上每張卡片的「綠色 v 向量」（不是原向量 x！）`,
        desc: '最後要提取的是每個詞的 Value（實際內容 v），所以只留綠色 v 參與計算，把剛剛算出的琥珀橘權重各自乘上綠色 v 向量。',
      }
    }
    return {
      title: `${roundPrefix}加權後的綠色 v 向量全部飛入 "${targetToken.word}" 底下相加！`,
      desc:
        activeTab === 'all' && targetIdx < TOKENS.length - 1
          ? `Context("${targetToken.word}") 已計算完成並永久保留在底端，下一步繼續算下一個字 "${TOKENS[targetIdx + 1].word}"！`
          : activeTab === 'all'
            ? '全部 4 個字的正式版 Self-Attention 都跑完了！4 個原始向量進去 → 4 個 Context 向量完整產出！'
            : `所有加權 v 向量（包含 "${targetToken.word}" 自己）匯聚相加，完成正式版 Context("${targetToken.word}") 的計算！`,
    }
  }, [activeTab, isPairOrLater, phase, targetIdx, targetToken, activePairToken, activePairIdx, numActive])

  const handleSwitchTab = (next: QkvTab) => {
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
      {/* Compact 3-Role Analogy Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mb-5">
        <div className="rounded-xl bg-blue-50/80 border border-blue-200 px-3.5 py-2.5 flex items-start gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
            <Search className="w-4 h-4" />
          </span>
          <div className="text-xs sm:text-sm leading-snug">
            <div className="font-extrabold text-blue-900">Query (q · 查詢)</div>
            <div className="text-stone-600">「我現在想找什麼資訊？」</div>
          </div>
        </div>

        <div className="rounded-xl bg-violet-50/80 border border-violet-200 px-3.5 py-2.5 flex items-start gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center shrink-0 mt-0.5">
            <Tag className="w-4 h-4" />
          </span>
          <div className="text-xs sm:text-sm leading-snug">
            <div className="font-extrabold text-violet-900">Key (k · 索引標籤)</div>
            <div className="text-stone-600">「我身上貼了什麼標籤供搜尋？」</div>
          </div>
        </div>

        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3.5 py-2.5 flex items-start gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
            <Package className="w-4 h-4" />
          </span>
          <div className="text-xs sm:text-sm leading-snug">
            <div className="font-extrabold text-emerald-900">Value (v · 實際內容)</div>
            <div className="text-stone-600">「被選中後，我提供什麼資料？」</div>
          </div>
        </div>
      </div>

      {/* 3-Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="inline-flex flex-wrap p-1 rounded-xl bg-stone-100 border border-stone-200 text-xs sm:text-sm gap-1">
          <button
            type="button"
            onClick={() => handleSwitchTab('ate')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'ate'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            查詢第 3 個字 "ate" (q_C)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('fish')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'fish'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            換第 4 個字 "fish" (q_D)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchTab('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              activeTab === 'all'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            完整版本：全部跑一次（含所有小步驟）
          </button>
        </div>
      </div>

      {/* Round Quick-Jump Strip in 'all' tab */}
      {activeTab === 'all' && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-stone-500">輪次進度：</span>
          {TOKENS.map((t, tIdx) => {
            const done =
              tIdx < persistedBefore || (tIdx === targetIdx && isSumPhase && mergeLanded)
            const current = isPairOrLater && tIdx === targetIdx
            return (
              <button
                key={`qkv-round-${t.code}`}
                type="button"
                onClick={() => {
                  setIsPlaying(false)
                  setStep(ALL_ROUND_START_IDX[tIdx])
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  current
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : done
                      ? 'bg-rose-50 text-rose-800 border-rose-300'
                      : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-50'
                }`}
              >
                {done && !current && <CheckCircle2 className="w-3.5 h-3.5 text-rose-600" />}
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

      {/* Step Banner */}
      <div className="mb-5 rounded-xl bg-violet-50/70 border border-violet-200 px-4 py-3">
        <div className="font-bold text-violet-950 text-sm sm:text-base flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-600 shrink-0" />
          <span>{stepMeta.title}</span>
        </div>
        <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
          {stepMeta.desc}
        </p>
      </div>

      {/* 4-Column Q / K / V Vertical Stage (isolated z-0 stacking context below sticky TopBar) */}
      <div className="overflow-x-auto pb-2 relative z-0">
        <div className="grid grid-cols-4 gap-3 min-w-[650px] overflow-visible">
          {TOKENS.map((t, idx) => {
            const isPreRoundAll = activeTab === 'all' && !isPairOrLater
            const isFuture = !isPreRoundAll && idx > targetIdx
            const isTarget = !isPreRoundAll && idx === targetIdx
            const isCurrentPartner = activePairIdx === idx
            const isInActivePair =
              activePairIdx !== null && (idx === activePairIdx || isTarget)
            const isDimmed = isFuture || (activePairIdx !== null && !isInActivePair)

            const scoreRevealed =
              !isPreRoundAll &&
              !isFuture &&
              (isSoftmaxOrLater || (activePairIdx !== null && idx <= activePairIdx))

            const scaledScore = !isFuture ? calc.scaledScores[idx] : 0
            const pct = !isFuture ? Math.round(calc.weights[idx] * 100) : 0
            const weightedV = !isFuture ? calc.weightedVs[idx] : ([0, 0] as [number, number])

            const hasPersistedContext = activeTab === 'all' && idx < persistedBefore
            const showTargetLandingBox = isSumPhase && isTarget
            const showBottomContextSlot =
              activeTab === 'all' || showTargetLandingBox

            return (
              <motion.div
                key={`qkv-${activeTab}-${t.code}`}
                animate={{ opacity: isFuture ? 0.42 : isDimmed ? 0.38 : 1 }}
                transition={{ duration: 0.2 }}
                style={{ zIndex: isFuture ? 1 : 10 - idx }}
                className={`rounded-2xl border-2 p-3 flex flex-col items-center text-center transition-colors relative ${
                  isFuture
                    ? 'border-dashed border-stone-300 bg-stone-50/70'
                    : isCurrentPartner
                      ? 'border-violet-500 bg-violet-50/50 shadow-sm'
                      : isTarget
                        ? 'border-blue-400 bg-blue-50/35 shadow-2xs'
                        : hasPersistedContext
                          ? 'border-rose-300 bg-white'
                          : 'border-stone-200 bg-white'
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-center gap-1 mb-1.5 min-h-[22px]">
                  <span className="font-mono text-[11px] font-bold text-stone-500">
                    Token {t.code}
                  </span>
                  {isTarget && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">
                      發問 (Q)
                    </span>
                  )}
                  {hasPersistedContext && !isTarget && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-rose-500" />
                  )}
                  {isFuture && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-200 text-stone-600">
                      <Lock className="w-2.5 h-2.5" /> 未來
                    </span>
                  )}
                </div>

                {/* Word */}
                <div
                  className={`px-3 h-10 rounded-xl font-mono text-base font-black flex items-center justify-center shadow-2xs ${
                    isFuture
                      ? 'bg-stone-300 text-stone-600'
                      : isTarget
                        ? 'bg-blue-600 text-white'
                        : isCurrentPartner
                          ? 'bg-violet-600 text-white'
                          : 'bg-stone-900 text-white'
                  }`}
                >
                  {t.word}
                </div>

                <ArrowDown className="w-3.5 h-3.5 text-stone-300 my-1" />

                {/* Raw Input Vector x */}
                <MiniColVec
                  label={`原 x_${t.code}`}
                  values={t.x}
                  accent="stone"
                  dimmed={isPairOrLater}
                />

                {/* Middle Working Area */}
                <div className="w-full flex-1 flex flex-col items-center">
                  {/* Split into q, k, v vertical columns side-by-side */}
                  {isSplitOrLater && (activeTab === 'all' || !isFuture) && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="w-full mt-2.5 pt-2.5 border-t border-dashed border-stone-200"
                    >
                      <div className="text-[10px] font-mono text-stone-400 mb-1.5">
                        × W_Q, W_K, W_V ↓
                      </div>
                      <div className="flex items-start justify-center gap-1.5">
                        <MiniColVec
                          label={`q_${t.code}`}
                          values={t.q}
                          accent="blue"
                          highlight={isTarget && activePairIdx !== null}
                          dimmed={
                            isFuture ||
                            isSoftmaxOrLater ||
                            (activePairIdx !== null && !isTarget)
                          }
                        />
                        <MiniColVec
                          label={`k_${t.code}`}
                          values={t.k}
                          accent="violet"
                          highlight={isCurrentPartner}
                          dimmed={
                            isFuture ||
                            isSoftmaxOrLater ||
                            (activePairIdx !== null && !isCurrentPartner)
                          }
                        />
                        <MiniColVec
                          label={`v_${t.code}`}
                          values={t.v}
                          accent="emerald"
                          highlight={!isFuture && phase === 'multiply'}
                          dimmed={
                            isFuture ||
                            activePairIdx !== null ||
                            phase === 'softmax' ||
                            phase === 'sum'
                          }
                        />
                      </div>
                    </motion.div>
                  )}

                  {isFuture ? (
                    <div className="w-full mt-3 pt-3 border-t border-dashed border-stone-300 text-[11px] text-stone-500 leading-snug">
                      還沒出現的字
                      <br />
                      不參與這輪計算
                    </div>
                  ) : isPreRoundAll ? (
                    <div className="w-full mt-3 pt-3 border-t border-dashed border-stone-200 text-[11px] text-stone-400">
                      {phase === 'intro' ? '準備一分為三產生 q, k, v' : '準備進入第 1 輪計算'}
                    </div>
                  ) : (
                    <>
                      {/* Scaled Dot Product Score */}
                      {isPairOrLater && (
                        <div
                          className={`w-full mt-3 pt-2.5 border-t border-dashed border-stone-200 transition-opacity ${
                            isMultiplyOrSum ? 'opacity-30' : 'opacity-100'
                          }`}
                        >
                          <div className="text-[10px] font-mono text-stone-400 mb-1">
                            q_{targetToken.code}·k_{t.code} ÷ √2
                          </div>
                          {scoreRevealed ? (
                            <motion.div
                              key={`qsc-${targetIdx}-${t.code}`}
                              initial={{ scale: 0.78, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className={`font-mono text-xs sm:text-sm font-black py-1 rounded-lg ${
                                isCurrentPartner
                                  ? 'bg-violet-600 text-white'
                                  : 'bg-stone-100 text-stone-800 border border-stone-200'
                              }`}
                            >
                              {fmt(scaledScore)}
                            </motion.div>
                          ) : (
                            <div className="font-mono text-xs text-stone-300 py-1 rounded-lg bg-stone-50 border border-dashed border-stone-200">
                              待計算
                            </div>
                          )}
                        </div>
                      )}

                      {/* Softmax Weight (distinct amber color) */}
                      {isSoftmaxOrLater && (
                        <motion.div
                          key={`qwt-${targetIdx}-${t.code}`}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="w-full mt-2.5"
                        >
                          <div className="text-center text-sm sm:text-base font-extrabold text-amber-800 font-mono bg-amber-50 border border-amber-300 rounded-lg py-1">
                            <span className="font-sans mr-1">權重</span>
                            {pct}%
                          </div>
                        </motion.div>
                      )}

                      {/* Multiply Step: Weight × GREEN v_j */}
                      {isMultiplyOrSum && (
                        <motion.div
                          key={`qmul-${targetIdx}-${t.code}`}
                          initial={{ opacity: 0, scale: 0.85, y: -6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          className="w-full mt-3 pt-2.5 border-t border-dashed border-amber-300 flex flex-col items-center relative"
                        >
                          <div className="text-xs sm:text-sm font-mono font-extrabold mb-2">
                            <span className="text-amber-700">{pct}%</span>
                            <span className="text-stone-400"> × </span>
                            <span className="text-emerald-700">v_{t.code}</span>
                            <span className="text-stone-400"> ↓</span>
                          </div>

                          <div className={isSumPhase ? 'opacity-30 transition-opacity duration-500' : ''}>
                            <MiniColVec
                              values={weightedV}
                              digits={2}
                              highlight={phase === 'multiply'}
                              accent="emerald"
                            />
                          </div>

                          {/* Flying clone for ALL active tokens including self */}
                          {isSumPhase && !mergeLanded && (
                            <motion.div
                              key={`qkv-fly-${activeTab}-${targetIdx}-${t.code}-${step}-${mergeReplayKey}`}
                              initial={{ x: '0%', y: 0, scale: 1 }}
                              animate={{
                                x: isTarget ? '0%' : ['0%', `${(targetIdx - idx) * 118}%`],
                                y: isTarget ? [0, 98] : [0, -14, 98],
                                scale: [1, 1.06, 0.96],
                              }}
                              transition={{
                                duration: 0.85,
                                delay: idx * 0.14,
                                ease: 'easeInOut',
                              }}
                              className="absolute left-0 right-0 top-9 z-30 flex justify-center pointer-events-none drop-shadow-lg"
                            >
                              <MiniColVec
                                values={weightedV}
                                digits={2}
                                highlight
                                accent="emerald"
                              />
                            </motion.div>
                          )}
                        </motion.div>
                      )}
                    </>
                  )}
                </div>

                {/* Persistent / Pre-allocated Landing Box (Rose color for Context output!) */}
                {showBottomContextSlot && (
                  <div
                    className={`w-full mt-3 pt-3 rounded-xl px-2 pb-2.5 min-h-[108px] flex flex-col items-center justify-center relative z-10 transition-colors ${
                      showTargetLandingBox || hasPersistedContext
                        ? 'border-t-2 border-rose-400 bg-rose-50/90'
                        : 'border-t border-dashed border-stone-200 bg-stone-50/60'
                    }`}
                  >
                    {showTargetLandingBox ? (
                      <AnimatePresence mode="wait">
                        {!mergeLanded ? (
                          <motion.div
                            key="qkv-slot"
                            initial={{ opacity: 0.6 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center gap-1.5"
                          >
                            <div className="text-xs font-extrabold text-rose-700">
                              ＋ v 向量相加中...
                            </div>
                            <div className="w-14 h-11 rounded-lg border-2 border-dashed border-rose-400 bg-white/70 flex items-center justify-center font-mono text-lg font-black text-rose-500 animate-pulse">
                              +
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key={`qkv-ctx-${targetIdx}-${step}-${mergeReplayKey}`}
                            initial={{ scale: 0.78, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 340, damping: 20 }}
                            className="flex flex-col items-center"
                          >
                            <div className="text-xs font-extrabold text-rose-800 mb-1">
                              context vector 計算完成
                            </div>
                            <div className="text-[11px] font-mono font-bold text-rose-700 mb-1">
                              Context("{targetToken.word}")
                            </div>
                            <MiniColVec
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
                        <div className="text-[11px] font-mono font-bold text-rose-800 mb-1">
                          Context("{t.word}")
                        </div>
                        <MiniColVec
                          values={ALL_QKV_RESULTS[idx].context}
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

      {/* Live Pair Q·K / √2 Calculation Box */}
      {activePairToken && activePairIdx !== null && (
        <motion.div
          key={`qkv-pair-${activeTab}-${targetIdx}-${activePairIdx}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-xl bg-stone-900 text-stone-100 p-4 font-mono text-xs sm:text-sm space-y-1"
        >
          <div className="font-sans text-xs font-bold text-violet-300">
            配對計算：<span className="text-blue-300">q_{targetToken.code} ("{targetToken.word}")</span> ·{' '}
            <span className="text-violet-300">k_{activePairToken.code} ("{activePairToken.word}")</span> ÷ √2
          </div>
          <div className="text-stone-300">
            [({fmt1(targetToken.q[0])}×{fmt1(activePairToken.k[0])}) + ({fmt1(targetToken.q[1])}×
            {fmt1(activePairToken.k[1])})] ÷ 1.414 = ({fmt(calc.rawDots[activePairIdx])}) ÷ 1.414 ={' '}
            <strong className="text-emerald-400 text-base">
              {fmt(calc.scaledScores[activePairIdx])}
            </strong>
          </div>
        </motion.div>
      )}

      {/* Full Weighted Sum of V on Final Sum Frame + Replay / Next Action */}
      {isSumPhase && (
        <div className="mt-4 space-y-3">
          <motion.div
            key={`qkv-sum-${activeTab}-${targetIdx}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-stone-900 text-stone-100 p-4 font-mono text-xs sm:text-sm space-y-2"
          >
            <div className="font-sans text-xs font-bold text-rose-300 uppercase tracking-wider">
              完整版計算式：把加權後的 Value (v) 向量全部相加！
            </div>
            <div className="text-xs text-stone-300 space-y-1">
              <div>
                第 1 維：
                {calc.weightedVs.map((v, i) => (
                  <span key={i}>
                    {i > 0 ? ' + ' : ''}({fmt(v[0])})
                  </span>
                ))}{' '}
                = <strong className="text-rose-300">{fmt(calc.context[0])}</strong>
              </div>
              <div>
                第 2 維：
                {calc.weightedVs.map((v, i) => (
                  <span key={i}>
                    {i > 0 ? ' + ' : ''}({fmt(v[1])})
                  </span>
                ))}{' '}
                = <strong className="text-rose-300">{fmt(calc.context[1])}</strong>
              </div>
            </div>
          </motion.div>

          <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              {activeTab === 'ate' ? (
                <>
                  <strong>"{targetToken.word}" 的 context vector 計算完成！</strong> 可換第 4 個字或切到完整版本一次跑完 4 個字！
                </>
              ) : activeTab === 'fish' ? (
                <>
                  <strong>"{targetToken.word}" 的 context vector 計算完成！</strong> 切到完整版本看 4 個字依序跑完所有小步驟！
                </>
              ) : targetIdx < TOKENS.length - 1 ? (
                <>
                  <strong>"{targetToken.word}" 已保留在底端！</strong> 按「下一步」或「播放」繼續算 <strong>"{TOKENS[targetIdx + 1].word}"</strong>！
                </>
              ) : (
                <>
                  <strong>全部 4 個字的正式版 Context 向量都計算完成並保留在底端了！</strong>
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs sm:text-sm hover:bg-blue-700 transition shadow-xs cursor-pointer"
                >
                  換第 4 個字 "fish"
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              {activeTab === 'fish' && (
                <button
                  type="button"
                  onClick={() => handleSwitchTab('all')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs sm:text-sm hover:bg-rose-700 transition shadow-xs cursor-pointer"
                >
                  看完整版本跑一次
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </InteractiveCard>
  )
}
