import { useState } from 'react'
import { motion } from 'framer-motion'
import { InteractiveCard } from '../../components/ui/InteractiveCard'

/* ===================== 4.d.1 Context Vector Physical Meaning ===================== */
interface AppleContextCase {
  id: 'fruit' | 'tech'
  sentence: string
  highlightWords: string[]
  // Target point on a clean 2D semantic plane [-1..1] x [-1..1]
  // x: 食物(-1) <-> 科技(+1), y: 抽象/品牌(-1) <-> 自然物(+1)
  shiftedPos: [number, number]
  label: string
  explanation: string
}

const APPLE_CASES: AppleContextCase[] = [
  {
    id: 'fruit',
    sentence: 'I ate a sweet apple',
    highlightWords: ['ate', 'sweet'],
    shiftedPos: [-0.72, 0.68],
    label: '偏向「水果／食物」語意區',
    explanation:
      '經過自注意力加權相加，"apple" 吸收了 "ate"（吃）與 "sweet"（甜）的向量，座標被拉往「水果／食物」方向！',
  },
  {
    id: 'tech',
    sentence: 'Apple launched a new iPhone',
    highlightWords: ['launched', 'iPhone'],
    shiftedPos: [0.74, -0.62],
    label: '偏向「科技公司／品牌」語意區',
    explanation:
      '同樣是 "apple"，在這裡吸收了 "launched"（發表）與 "iPhone" 的向量，座標就被拉往「科技品牌」方向！',
  },
]

const RAW_APPLE_POS: [number, number] = [0.0, 0.05]

function toMapX(v: number) {
  return 32 + ((v + 1) / 2) * 296
}
function toMapY(v: number) {
  return 24 + ((1 - v) / 2) * 192
}

export function ContextVectorMeaningDemo() {
  const [caseId, setCaseId] = useState<'fruit' | 'tech'>('fruit')
  const current = APPLE_CASES.find((c) => c.id === caseId) ?? APPLE_CASES[0]

  return (
    <InteractiveCard onReset={() => setCaseId('fruit')}>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs font-bold text-stone-500">
          點選不同句子，看同一個詞 "apple" 的向量如何移動：
        </span>
        {APPLE_CASES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCaseId(c.id)}
            className={`px-3.5 py-1.5 rounded-lg font-mono text-xs sm:text-sm font-bold border transition cursor-pointer ${
              c.id === caseId
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            "{c.sentence}"
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: 2D Vector Shift Visualization */}
        <div className="lg:col-span-6 rounded-2xl border border-stone-200 bg-white p-3 shadow-2xs">
          <svg viewBox="0 0 360 240" className="w-full h-auto select-none">
            <defs>
              <marker
                id="ctx-shift-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
              </marker>
            </defs>

            <rect x={32} y={24} width={296} height={192} rx={10} fill="#fafaf9" stroke="#e7e5e4" />
            <line x1={32} y1={120} x2={328} y2={120} stroke="#e7e5e4" strokeDasharray="3 3" />
            <line x1={180} y1={24} x2={180} y2={216} stroke="#e7e5e4" strokeDasharray="3 3" />

            {/* Semantic Region Halos */}
            <ellipse
              cx={toMapX(-0.7)}
              cy={toMapY(0.62)}
              rx={52}
              ry={32}
              fill="rgba(245, 158, 11, 0.12)"
              stroke="rgba(245, 158, 11, 0.35)"
              strokeDasharray="4 3"
            />
            <text x={toMapX(-0.7)} y={toMapY(0.88)} textAnchor="middle" className="fill-amber-700 text-[11px] font-bold">
              🍎 水果／食物區
            </text>

            <ellipse
              cx={toMapX(0.7)}
              cy={toMapY(-0.58)}
              rx={54}
              ry={32}
              fill="rgba(37, 99, 235, 0.10)"
              stroke="rgba(37, 99, 235, 0.35)"
              strokeDasharray="4 3"
            />
            <text x={toMapX(0.7)} y={toMapY(-0.88)} textAnchor="middle" className="fill-blue-700 text-[11px] font-bold">
              📱 科技公司區
            </text>

            {/* Shift Arrow from Raw Embedding -> Context Vector */}
            <motion.line
              x1={toMapX(RAW_APPLE_POS[0])}
              y1={toMapY(RAW_APPLE_POS[1])}
              animate={{
                x2: toMapX(current.shiftedPos[0]),
                y2: toMapY(current.shiftedPos[1]),
              }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
              stroke="#059669"
              strokeWidth="3"
              strokeDasharray="5 3"
              markerEnd="url(#ctx-shift-arrow)"
            />

            {/* Static Raw Embedding Dot */}
            <circle
              cx={toMapX(RAW_APPLE_POS[0])}
              cy={toMapY(RAW_APPLE_POS[1])}
              r={7}
              fill="#78716c"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={toMapX(RAW_APPLE_POS[0])}
              y={toMapY(RAW_APPLE_POS[1]) - 12}
              textAnchor="middle"
              className="fill-stone-600 text-[11px] font-bold"
            >
              原 Embedding ("apple")
            </text>

            {/* Dynamic Context Vector Dot */}
            <motion.g
              animate={{
                x: toMapX(current.shiftedPos[0]),
                y: toMapY(current.shiftedPos[1]),
              }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            >
              <circle r={14} fill="rgba(16, 185, 129, 0.22)" />
              <circle r={8} fill="#059669" stroke="#ffffff" strokeWidth="2.5" />
              <text
                y={22}
                textAnchor="middle"
                className="fill-emerald-800 text-[11px] font-black"
              >
                Context("apple")
              </text>
            </motion.g>
          </svg>
        </div>

        {/* Right: Plain-Language Explanation */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 space-y-2">
            <div className="text-xs font-bold text-stone-400 uppercase">目前句子</div>
            <div className="font-mono text-base sm:text-lg font-bold text-stone-900 flex flex-wrap gap-1.5">
              {current.sentence.split(' ').map((word, idx) => {
                const isApple = word.toLowerCase() === 'apple'
                const isClue = current.highlightWords.includes(word)
                return (
                  <span
                    key={idx}
                    className={`px-2 py-0.5 rounded-md ${
                      isApple
                        ? 'bg-emerald-600 text-white'
                        : isClue
                          ? 'bg-blue-100 text-blue-900 border border-blue-300'
                          : 'text-stone-600'
                    }`}
                  >
                    {word}
                  </span>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1.5">
            <div className="font-bold text-emerald-900 text-sm sm:text-base">
              👉 {current.label}
            </div>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              {current.explanation}
            </p>
          </div>
        </div>
      </div>
    </InteractiveCard>
  )
}

/* ===================== 4.d.2 Interactive Softmax Explainer ===================== */
const DEFAULT_SCORES: [number, number, number] = [-0.13, 0.76, 1.06]
const LABELS = ['Token A ("The")', 'Token B ("cat")', 'Token C ("ate")']

export function SoftmaxExplainerDemo() {
  const [scores, setScores] = useState<[number, number, number]>(DEFAULT_SCORES)

  const exps = scores.map((s) => Math.exp(s))
  const sumExp = exps.reduce((a, b) => a + b, 0)
  const probs = exps.map((e) => (e / sumExp) * 100)

  const updateScore = (idx: number, val: number) => {
    setScores((prev) => {
      const next: [number, number, number] = [...prev]
      next[idx] = val
      return next
    })
  }

  return (
    <InteractiveCard onReset={() => setScores(DEFAULT_SCORES)}>
      {/* Prominent Large Fraction Formula Header */}
      <div className="mb-5 rounded-xl bg-stone-900 text-stone-100 px-5 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 font-mono text-lg sm:text-2xl font-bold">
          <span className="text-amber-300">Softmax(sᵢ)</span>
          <span className="text-stone-400">=</span>
          <div className="inline-flex flex-col items-center leading-tight">
            <span className="text-blue-300 px-3 pb-1 border-b-2 border-stone-500">
              e<sup className="text-sm sm:text-base">sᵢ</sup>
            </span>
            <span className="text-emerald-300 pt-1 text-base sm:text-xl">
              e<sup className="text-xs sm:text-sm">s₁</sup> + e
              <sup className="text-xs sm:text-sm">s₂</sup> + e
              <sup className="text-xs sm:text-sm">s₃</sup>
            </span>
          </div>
        </div>
        <span className="font-sans text-xs sm:text-sm text-stone-400 text-center sm:text-right">
          預設數值就是剛剛 "ate" 算出的 3 個內積分數！
        </span>
      </div>

      {/* 3 Interactive Rows: Slider (Raw Score) -> e^s -> Softmax % */}
      <div className="space-y-3">
        {scores.map((s, idx) => (
          <div
            key={LABELS[idx]}
            className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
          >
            {/* Slider */}
            <div className="md:col-span-5 space-y-1">
              <div className="flex justify-between text-xs sm:text-sm font-bold">
                <span className="text-stone-700">{LABELS[idx]}</span>
                <span
                  className={`font-mono ${s >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}
                >
                  原始分數 {s >= 0 ? '+' : ''}
                  {s.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.05}
                value={s}
                onChange={(e) => updateScore(idx, parseFloat(e.target.value))}
                className="w-full course-slider"
              />
            </div>

            {/* Step 1: e^s */}
            <div className="md:col-span-3 text-center bg-white rounded-lg border border-stone-200 py-2 px-2 font-mono text-xs sm:text-sm">
              <div className="text-[10px] text-stone-400 font-sans">① 取指數變正數</div>
              <div className="font-bold text-blue-700">
                e^({s.toFixed(2)}) = {exps[idx].toFixed(2)}
              </div>
            </div>

            {/* Step 2: Normalized Softmax % */}
            <div className="md:col-span-4 bg-blue-50/80 border border-blue-200 rounded-lg py-2 px-3 text-center">
              <div className="text-[10px] text-blue-700/80 font-mono">
                ② ÷ 總和 {sumExp.toFixed(2)}
              </div>
              <div className="font-mono text-base sm:text-lg font-black text-blue-800">
                {probs[idx].toFixed(1)}%
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sum = 100% Footer */}
      <div className="mt-4 rounded-xl bg-emerald-50/80 border border-emerald-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <span className="text-stone-700">
          不管你把上面分數拉成多大的正數或負數，三個結果永遠是<strong>正數</strong>且：
        </span>
        <span className="font-mono font-black text-emerald-800">
          {probs[0].toFixed(1)}% + {probs[1].toFixed(1)}% + {probs[2].toFixed(1)}% = 100.0%
        </span>
      </div>
    </InteractiveCard>
  )
}
