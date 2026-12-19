import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, EyeOff } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { StepperControls } from '../../components/ui/StepperControls'

const TOKEN_NAMES = ['The', 'cat', 'sat']

// Concrete, hand-checkable 3×2 matrices
const X_MAT = [
  [1.0, 0.0],
  [0.5, 1.0],
  [1.0, 0.5],
]

const WQ_MAT = [
  [1.0, 0.0],
  [0.0, 1.0],
]

const Q_MAT = [
  [1.0, 0.0],
  [0.0, 1.0],
  [1.0, 1.0],
]

const K_MAT = [
  [1.0, 0.0],
  [1.0, 1.0],
  [0.0, 1.0],
]

// K^T (2×3)
const KT_MAT = [
  [1.0, 1.0, 0.0],
  [0.0, 1.0, 1.0],
]

// Raw scores S = Q × K^T (3×3)
const S_MAT = [
  [1.0, 1.0, 0.0],
  [0.0, 1.0, 1.0],
  [1.0, 2.0, 1.0],
]

// Softmax(Mask(S / sqrt(2))) (3×3), exact to 2 decimals!
// Row 0: [1.00, 0, 0]
// Row 1: exp(0)=1, exp(0.707)=2.03 -> [0.33, 0.67, 0]
// Row 2: exp(0.707)=2.03, exp(1.414)=4.11, exp(0.707)=2.03 -> [0.25, 0.50, 0.25]
const A_MAT = [
  [1.0, 0.0, 0.0],
  [0.33, 0.67, 0.0],
  [0.25, 0.5, 0.25],
]

const V_MAT = [
  [1.0, 0.0],
  [0.0, 2.0],
  [2.0, 1.0],
]

// Output = A × V (3×2)
const OUT_MAT = [
  [1.0, 0.0],
  [0.33, 1.34],
  [0.75, 1.25],
]

const STAGE_META = [
  {
    badge: '階段 1 / 4',
    title: 'X × W_Q = Q（把整句話打包成矩陣，一次算出 Q、K、V）',
    desc: '矩陣乘法的本質就是「左邊每一列」跟「右邊每一欄」做內積。把 3 個 Token 疊成 3×2 矩陣，一次乘法就能同時算出全部人的向量，完全不用寫迴圈！',
  },
  {
    badge: '階段 2 / 4',
    title: 'S = Q × Kᵀ（一次矩陣乘法，算出所有字兩兩之間的內積分數！）',
    desc: '點擊右邊 3×3 分數矩陣裡的任意一格，看看左邊 Q 的哪一列與 Kᵀ 的哪一欄相乘得到它！',
  },
  {
    badge: '階段 3 / 4',
    title: 'Causal Mask + Softmax → 注意力權重矩陣 A',
    desc: '文字接龍時「不能偷看未來的字」，所以右上角（未來位置）會被遮罩歸零，再對每一列做縮放 (÷√2) 與 Softmax，讓每一列權重總和都等於 1.00！',
  },
  {
    badge: '階段 4 / 4',
    title: 'Output = A × V（最後一次矩陣乘法，完成所有字的加權平均！）',
    desc: '點擊右邊 3×2 輸出矩陣裡的任意一格，看權重矩陣 A 如何一次把所有詞的 V 向量混合出包含上下文的新向量！',
  },
]

export function AttentionMatmulDemo() {
  const [stage, setStage] = useState(1) // default to Stage 2 (Q × K^T) — the most iconic step!
  const [selRow, setSelRow] = useState(2) // 'sat'
  const [selCol, setSelCol] = useState(1) // 'cat'

  const handleStageChange = (next: number) => {
    setStage(next)
    if (next === 1) {
      setSelRow(2)
      setSelCol(1)
    } else if (next === 3) {
      setSelRow(2)
      setSelCol(1)
    } else {
      setSelRow(0)
      setSelCol(0)
    }
  }

  // Ensure selCol stays within bounds for 3×2 outputs
  const safeCol = stage === 0 || stage === 3 ? Math.min(selCol, 1) : selCol

  return (
    <InteractiveCard
      onReset={() => {
        setStage(1)
        setSelRow(2)
        setSelCol(1)
      }}
    >
      {/* Prominent Official Formula Banner */}
      <div className="mb-5 rounded-xl bg-stone-900 text-stone-100 px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-sm sm:text-base font-bold">
          Attention(Q, K, V) ={' '}
          <span className="text-amber-300">softmax</span>(
          <span className="text-blue-300">Q</span> ·{' '}
          <span className="text-violet-300">Kᵀ</span> / √d_k) ·{' '}
          <span className="text-emerald-300">V</span>
        </div>
        <span className="text-xs font-mono text-stone-400">
          範例：3 個 Token ("The", "cat", "sat") × 2 維
        </span>
      </div>

      {/* Stage Stepper */}
      <div className="mb-5">
        <StepperControls
          currentStep={stage}
          totalSteps={STAGE_META.length}
          isPlaying={false}
          onTogglePlay={() => handleStageChange((stage + 1) % STAGE_META.length)}
          onPrev={() => handleStageChange(Math.max(0, stage - 1))}
          onNext={() => handleStageChange(Math.min(STAGE_META.length - 1, stage + 1))}
          onReset={() => handleStageChange(0)}
          onJumpTo={handleStageChange}
          stepLabel={STAGE_META[stage].badge}
        />
      </div>

      {/* Stage Explanation */}
      <div className="mb-5 rounded-xl bg-blue-50/70 border border-blue-200 px-4 py-3">
        <div className="font-bold text-blue-950 text-sm sm:text-base flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          {STAGE_META[stage].title}
        </div>
        <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
          {STAGE_META[stage].desc}
        </p>
      </div>

      {/* Interactive Matrix Multiplication Stage */}
      <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5 overflow-x-auto">
        {stage === 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-4 min-w-[520px]">
              {/* X (3×2) */}
              <div className="bg-white rounded-xl border border-stone-200 p-3">
                <div className="text-xs font-mono font-bold text-stone-600 text-center mb-2">
                  X (3×2)
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {X_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-8 text-right text-stone-400 text-[11px]">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((v, c) => (
                        <span
                          key={c}
                          className={`w-12 py-1 text-center rounded font-bold ${
                            r === selRow
                              ? 'bg-blue-600 text-white'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {v.toFixed(1)}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <span className="font-mono text-xl font-black text-stone-400">×</span>

              {/* W_Q (2×2) */}
              <div className="bg-white rounded-xl border border-stone-200 p-3">
                <div className="text-xs font-mono font-bold text-violet-700 text-center mb-2">
                  W_Q (2×2)
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {WQ_MAT.map((row, r) => (
                    <div key={r} className="flex gap-1.5">
                      {row.map((v, c) => (
                        <span
                          key={c}
                          className={`w-12 py-1 text-center rounded font-bold ${
                            c === safeCol
                              ? 'bg-violet-600 text-white'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {v.toFixed(1)}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <span className="font-mono text-xl font-black text-stone-400">=</span>

              {/* Result (3×2) */}
              <div className="bg-white rounded-xl border-2 border-blue-300 p-3">
                <div className="text-xs font-mono font-bold text-blue-700 text-center mb-2">
                  Q (3×2)（點擊任意格）
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {X_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-8 text-right text-stone-400 text-[11px]">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((v, c) => {
                        const active = r === selRow && c === safeCol
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setSelRow(r)
                              setSelCol(c)
                            }}
                            className={`w-12 py-1 text-center rounded font-bold cursor-pointer transition ${
                              active
                                ? 'bg-amber-500 text-white ring-2 ring-amber-300'
                                : 'bg-blue-50 text-blue-900 hover:bg-blue-100'
                            }`}
                          >
                            {v.toFixed(1)}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-stone-900 text-stone-100 px-4 py-3 font-mono text-xs sm:text-sm text-center">
              Q[{TOKEN_NAMES[selRow]}, 欄{safeCol}] = ({X_MAT[selRow][0].toFixed(1)} ×{' '}
              {WQ_MAT[0][safeCol].toFixed(1)}) + ({X_MAT[selRow][1].toFixed(1)} ×{' '}
              {WQ_MAT[1][safeCol].toFixed(1)}) ={' '}
              <strong className="text-amber-300">
                {(
                  X_MAT[selRow][0] * WQ_MAT[0][safeCol] +
                  X_MAT[selRow][1] * WQ_MAT[1][safeCol]
                ).toFixed(1)}
              </strong>
              <span className="block font-sans text-xs text-stone-400 mt-1">
                同理：X × W_K 得到 K (3×2)，X × W_V 得到 V (3×2) — 全都是矩陣乘法！
              </span>
            </div>
          </div>
        )}

        {stage === 1 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-4 min-w-[560px]">
              {/* Q (3×2) */}
              <div className="bg-white rounded-xl border border-stone-200 p-3">
                <div className="text-xs font-mono font-bold text-blue-700 text-center mb-2">
                  Q (3×2)
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {Q_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-8 text-right text-stone-400 text-[11px]">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((v, c) => (
                        <span
                          key={c}
                          className={`w-11 py-1 text-center rounded font-bold ${
                            r === selRow
                              ? 'bg-blue-600 text-white'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {v.toFixed(1)}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <span className="font-mono text-xl font-black text-stone-400">×</span>

              {/* K^T (2×3) */}
              <div className="bg-white rounded-xl border border-stone-200 p-3">
                <div className="text-xs font-mono font-bold text-violet-700 text-center mb-1">
                  Kᵀ (2×3)
                </div>
                <div className="flex gap-1.5 mb-1 font-mono text-[11px] text-stone-400 justify-center">
                  {TOKEN_NAMES.map((t) => (
                    <span key={t} className="w-11 text-center">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {KT_MAT.map((row, r) => (
                    <div key={r} className="flex gap-1.5">
                      {row.map((v, c) => (
                        <span
                          key={c}
                          className={`w-11 py-1 text-center rounded font-bold ${
                            c === selCol
                              ? 'bg-violet-600 text-white'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {v.toFixed(1)}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <span className="font-mono text-xl font-black text-stone-400">=</span>

              {/* Scores S = Q × K^T (3×3) */}
              <div className="bg-white rounded-xl border-2 border-amber-400 p-3">
                <div className="text-xs font-mono font-bold text-amber-800 text-center mb-1">
                  Scores S (3×3)（點任意格）
                </div>
                <div className="flex gap-1.5 mb-1 pl-9 font-mono text-[11px] text-stone-400">
                  {TOKEN_NAMES.map((t) => (
                    <span key={t} className="w-11 text-center">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {S_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-8 text-right text-stone-400 text-[11px]">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((v, c) => {
                        const active = r === selRow && c === selCol
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setSelRow(r)
                              setSelCol(c)
                            }}
                            className={`w-11 py-1 text-center rounded font-bold cursor-pointer transition ${
                              active
                                ? 'bg-amber-500 text-white ring-2 ring-amber-300'
                                : 'bg-amber-50 text-amber-950 hover:bg-amber-100'
                            }`}
                          >
                            {v.toFixed(1)}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Dot Product Breakdown */}
            <motion.div
              key={`${selRow}-${selCol}`}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              className="rounded-xl bg-stone-900 text-stone-100 px-4 py-3 font-mono text-xs sm:text-sm text-center"
            >
              分數[「<span className="text-blue-300">{TOKEN_NAMES[selRow]}</span>」對「
              <span className="text-violet-300">{TOKEN_NAMES[selCol]}</span>」] = (
              {Q_MAT[selRow][0].toFixed(1)} × {K_MAT[selCol][0].toFixed(1)}) + (
              {Q_MAT[selRow][1].toFixed(1)} × {K_MAT[selCol][1].toFixed(1)}) ={' '}
              <strong className="text-amber-300 text-base">
                {S_MAT[selRow][selCol].toFixed(1)}
              </strong>
            </motion.div>
          </div>
        )}

        {stage === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-6 min-w-[460px]">
              {/* Masked Scaled Scores */}
              <div className="bg-white rounded-xl border border-stone-200 p-3.5">
                <div className="text-xs font-mono font-bold text-stone-600 text-center mb-2 flex items-center justify-center gap-1">
                  <EyeOff className="w-3.5 h-3.5 text-rose-500" />
                  遮罩未來 (Mask) ＋ 除以 √2
                </div>
                <div className="flex gap-1.5 mb-1 pl-9 font-mono text-[11px] text-stone-400">
                  {TOKEN_NAMES.map((t) => (
                    <span key={t} className="w-14 text-center">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="space-y-1.5 font-mono text-xs">
                  {S_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-8 text-right text-stone-500 font-bold">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((v, c) => {
                        const masked = c > r
                        return (
                          <span
                            key={c}
                            className={`w-14 py-1.5 text-center rounded font-bold ${
                              masked
                                ? 'bg-stone-200/80 text-stone-400 line-through'
                                : 'bg-stone-100 text-stone-800'
                            }`}
                          >
                            {masked ? '-∞' : (v / Math.SQRT2).toFixed(2)}
                          </span>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <span className="font-mono text-sm font-black text-blue-600">
                Softmax →
              </span>

              {/* Attention Weight Matrix A */}
              <div className="bg-white rounded-xl border-2 border-blue-400 p-3.5">
                <div className="text-xs font-mono font-bold text-blue-700 text-center mb-2">
                  注意力權重矩陣 A (3×3)
                </div>
                <div className="flex gap-1.5 mb-1 pl-9 font-mono text-[11px] text-stone-400">
                  {TOKEN_NAMES.map((t) => (
                    <span key={t} className="w-14 text-center">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="space-y-1.5 font-mono text-xs">
                  {A_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-8 text-right text-stone-500 font-bold">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((w, c) => {
                        const masked = c > r
                        return (
                          <span
                            key={c}
                            className={`w-14 py-1.5 text-center rounded font-bold ${
                              masked
                                ? 'bg-stone-100 text-stone-300'
                                : w >= 0.5
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-blue-100 text-blue-900'
                            }`}
                          >
                            {w.toFixed(2)}
                          </span>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-xs sm:text-sm text-center text-stone-600">
              觀察每一列加總：The (<code className="font-mono">1.00</code>)、cat (
              <code className="font-mono">0.33 + 0.67 = 1.00</code>)、sat (
              <code className="font-mono">0.25 + 0.50 + 0.25 = 1.00</code>)！
            </div>
          </div>
        )}

        {stage === 3 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-4 min-w-[560px]">
              {/* A (3×3) */}
              <div className="bg-white rounded-xl border border-stone-200 p-3">
                <div className="text-xs font-mono font-bold text-blue-700 text-center mb-2">
                  權重 A (3×3)
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {A_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1">
                      <span className="w-8 text-right text-stone-400 text-[11px]">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((v, c) => (
                        <span
                          key={c}
                          className={`w-11 py-1 text-center rounded font-bold ${
                            r === selRow
                              ? 'bg-blue-600 text-white'
                              : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {v.toFixed(2)}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <span className="font-mono text-xl font-black text-stone-400">×</span>

              {/* V (3×2) */}
              <div className="bg-white rounded-xl border border-stone-200 p-3">
                <div className="text-xs font-mono font-bold text-emerald-700 text-center mb-2">
                  內容 V (3×2)
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {V_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-8 text-right text-stone-400 text-[11px]">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((v, c) => (
                        <span
                          key={c}
                          className={`w-11 py-1 text-center rounded font-bold ${
                            c === safeCol
                              ? 'bg-emerald-600 text-white'
                              : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {v.toFixed(1)}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <span className="font-mono text-xl font-black text-stone-400">=</span>

              {/* Output (3×2) */}
              <div className="bg-white rounded-xl border-2 border-emerald-400 p-3">
                <div className="text-xs font-mono font-bold text-emerald-800 text-center mb-2">
                  Output (3×2)（點任意格）
                </div>
                <div className="space-y-1 font-mono text-xs sm:text-sm">
                  {OUT_MAT.map((row, r) => (
                    <div key={r} className="flex items-center gap-1.5">
                      <span className="w-8 text-right text-stone-400 text-[11px]">
                        {TOKEN_NAMES[r]}
                      </span>
                      {row.map((v, c) => {
                        const active = r === selRow && c === safeCol
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setSelRow(r)
                              setSelCol(c)
                            }}
                            className={`w-12 py-1 text-center rounded font-bold cursor-pointer transition ${
                              active
                                ? 'bg-amber-500 text-white ring-2 ring-amber-300'
                                : 'bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                            }`}
                          >
                            {v.toFixed(2)}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <motion.div
              key={`out-${selRow}-${safeCol}`}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              className="rounded-xl bg-stone-900 text-stone-100 px-4 py-3 font-mono text-xs sm:text-sm text-center"
            >
              Output[「<span className="text-blue-300">{TOKEN_NAMES[selRow]}</span>」, 維度
              {safeCol}] = ({A_MAT[selRow][0].toFixed(2)}×{V_MAT[0][safeCol].toFixed(1)}) + (
              {A_MAT[selRow][1].toFixed(2)}×{V_MAT[1][safeCol].toFixed(1)}) + (
              {A_MAT[selRow][2].toFixed(2)}×{V_MAT[2][safeCol].toFixed(1)}) ={' '}
              <strong className="text-emerald-300 text-base">
                {OUT_MAT[selRow][safeCol].toFixed(2)}
              </strong>
            </motion.div>
          </div>
        )}
      </div>
    </InteractiveCard>
  )
}
