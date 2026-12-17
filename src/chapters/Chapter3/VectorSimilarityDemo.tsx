import { useState } from 'react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { WORDS_2D } from './EmbeddingDemo'

const SVG_SIZE = 320
const PAD = 38
const PLOT_SIZE = SVG_SIZE - PAD * 2
const CX = SVG_SIZE / 2
const CY = SVG_SIZE / 2

function toX(v: number) {
  return PAD + ((v + 1) / 2) * PLOT_SIZE
}
function toY(v: number) {
  return PAD + ((1 - v) / 2) * PLOT_SIZE
}
function fmt(v: number) {
  return (v >= 0 ? '+' : '') + v.toFixed(2)
}

export function VectorSimilarityDemo() {
  const [wordAId, setWordAId] = useState<number>(88) // 國王
  const [wordBId, setWordBId] = useState<number>(62) // 王子

  const wordA = WORDS_2D.find((w) => w.id === wordAId) ?? WORDS_2D[0]
  const wordB = WORDS_2D.find((w) => w.id === wordBId) ?? WORDS_2D[2]

  const [ax, ay] = wordA.vec
  const [bx, by] = wordB.vec
  const dotProduct = ax * bx + ay * by

  const normA = Math.hypot(ax, ay)
  const normB = Math.hypot(bx, by)
  const cosAngle = Math.max(-1, Math.min(1, dotProduct / (normA * normB)))
  const angleDeg = Math.round((Math.acos(cosAngle) * 180) / Math.PI)

  // Scale meter [-1.1, +1.1] -> [2%, 98%]
  const meterPct = Math.max(2, Math.min(98, ((dotProduct + 1.1) / 2.2) * 100))

  const verdict =
    dotProduct > 0.35
      ? { text: '方向高度一致（高度正相關）', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
      : dotProduct < -0.35
        ? { text: '指向相反象限（強烈負值）', cls: 'text-rose-700 bg-rose-50 border-rose-200' }
        : { text: '夾角接近垂直（關聯較弱／接近 0）', cls: 'text-amber-800 bg-amber-50 border-amber-200' }

  return (
    <InteractiveCard
      onReset={() => {
        setWordAId(88)
        setWordBId(62)
      }}
    >
      {/* Word A & Word B Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
        <div className="rounded-xl bg-blue-50/60 border border-blue-200/80 p-3">
          <div className="text-xs font-bold text-blue-800 mb-2">
            選擇向量 A（藍色箭頭）：
          </div>
          <div className="flex flex-wrap gap-1.5">
            {WORDS_2D.map((w) => (
              <button
                key={`a-${w.id}`}
                type="button"
                onClick={() => setWordAId(w.id)}
                className={`px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  w.id === wordAId
                    ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-blue-50'
                }`}
              >
                {w.word}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-violet-50/60 border border-violet-200/80 p-3">
          <div className="text-xs font-bold text-violet-800 mb-2">
            選擇向量 B（紫色箭頭）：
          </div>
          <div className="flex flex-wrap gap-1.5">
            {WORDS_2D.map((w) => (
              <button
                key={`b-${w.id}`}
                type="button"
                onClick={() => setWordBId(w.id)}
                className={`px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  w.id === wordBId
                    ? 'bg-violet-600 text-white border-violet-600 shadow-2xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-violet-50'
                }`}
              >
                {w.word}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: Same -1..+1 2D Coordinate System showing Word A & Word B arrows */}
        <div className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-3 flex flex-col items-center shadow-2xs">
          <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="w-full max-w-[300px] h-auto select-none">
            <defs>
              <marker
                id="dot-arrow-a"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
              </marker>
              <marker
                id="dot-arrow-b"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c3aed" />
              </marker>
            </defs>

            <rect
              x={PAD}
              y={PAD}
              width={PLOT_SIZE}
              height={PLOT_SIZE}
              fill="#fafaf9"
              stroke="#e7e5e4"
            />

            {/* Grid & Axes */}
            {[-1, -0.5, 0, 0.5, 1].map((v) => (
              <g key={v}>
                <line
                  x1={toX(v)}
                  y1={PAD}
                  x2={toX(v)}
                  y2={PAD + PLOT_SIZE}
                  stroke={v === 0 ? '#a8a29e' : '#e7e5e4'}
                  strokeWidth={v === 0 ? 1.5 : 1}
                  strokeDasharray={v === 0 ? undefined : '3 3'}
                />
                <line
                  x1={PAD}
                  y1={toY(v)}
                  x2={PAD + PLOT_SIZE}
                  y2={toY(v)}
                  stroke={v === 0 ? '#a8a29e' : '#e7e5e4'}
                  strokeWidth={v === 0 ? 1.5 : 1}
                  strokeDasharray={v === 0 ? undefined : '3 3'}
                />
              </g>
            ))}

            {/* Subtle axis end labels */}
            <text x={PAD + 4} y={CY - 5} className="fill-stone-400 text-[10px]">男</text>
            <text x={PAD + PLOT_SIZE - 14} y={CY - 5} className="fill-stone-400 text-[10px]">女</text>
            <text x={CX + 5} y={PAD + 12} className="fill-stone-400 text-[10px]">皇室</text>
            <text x={CX + 5} y={PAD + PLOT_SIZE - 5} className="fill-stone-400 text-[10px]">平民</text>

            {/* Other words as subtle reference dots */}
            {WORDS_2D.map((w) => {
              const isSelected = w.id === wordAId || w.id === wordBId
              if (isSelected) return null
              return (
                <g key={`ref-${w.id}`} opacity={0.4}>
                  <circle cx={toX(w.vec[0])} cy={toY(w.vec[1])} r={4} fill="#a8a29e" />
                  <text
                    x={toX(w.vec[0])}
                    y={toY(w.vec[1]) - 7}
                    textAnchor="middle"
                    className="fill-stone-500 text-[10px]"
                  >
                    {w.word}
                  </text>
                </g>
              )
            })}

            {/* Vector A arrow */}
            <line
              x1={CX}
              y1={CY}
              x2={toX(ax)}
              y2={toY(ay)}
              stroke="#2563eb"
              strokeWidth="3.5"
              strokeLinecap="round"
              markerEnd="url(#dot-arrow-a)"
            />
            <text
              x={toX(ax)}
              y={toY(ay) + (ay >= 0 ? -10 : 18)}
              textAnchor="middle"
              className="fill-blue-700 text-[13px] font-black"
            >
              A：{wordA.word}
            </text>

            {/* Vector B arrow */}
            <line
              x1={CX}
              y1={CY}
              x2={toX(bx)}
              y2={toY(by)}
              stroke="#7c3aed"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={wordAId === wordBId ? '5 4' : undefined}
              markerEnd="url(#dot-arrow-b)"
            />
            {wordAId !== wordBId && (
              <text
                x={toX(bx)}
                y={toY(by) + (by >= 0 ? -10 : 18)}
                textAnchor="middle"
                className="fill-violet-700 text-[13px] font-black"
              >
                B：{wordB.word}
              </text>
            )}

            <circle cx={CX} cy={CY} r={4} fill="#57534e" />
          </svg>
        </div>

        {/* Right: Exact Dot Product Calculation */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl bg-stone-900 text-stone-100 p-4 sm:p-5 space-y-2 font-mono">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-sans text-xs font-bold text-blue-300 uppercase tracking-wider">
                內積（Dot Product）計算結果
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-amber-300">
                兩向量夾角 ≈ {angleDeg}°
              </span>
            </div>

            <div className="text-xs sm:text-sm text-stone-300 pt-1">
              <span className="text-blue-300 font-bold">{wordA.word}</span> [{fmt(ax)}, {fmt(ay)}] ·{' '}
              <span className="text-violet-300 font-bold">{wordB.word}</span> [{fmt(bx)}, {fmt(by)}]
            </div>
            <div className="text-xs sm:text-sm text-stone-400">
              = ({fmt(ax)}) × ({fmt(bx)}) + ({fmt(ay)}) × ({fmt(by)})
            </div>
            <div className="text-xs sm:text-sm text-stone-400">
              = ({fmt(ax * bx)}) + ({fmt(ay * by)})
            </div>
            <div
              className={`text-2xl font-black pt-1 ${
                dotProduct > 0.25
                  ? 'text-emerald-400'
                  : dotProduct < -0.25
                    ? 'text-rose-400'
                    : 'text-amber-300'
              }`}
            >
              內積 = {fmt(dotProduct)}
            </div>
          </div>

          {/* Visual Scale Bar + Semantic Verdict */}
          <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-3">
            <div>
              <div className="flex justify-between text-[11px] font-mono text-stone-400 mb-1.5">
                <span>負值（方向相反）</span>
                <span>0（接近垂直）</span>
                <span>正值（方向一致）</span>
              </div>
              <div className="relative h-3 rounded-full bg-gradient-to-r from-rose-400 via-stone-200 to-emerald-500">
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-stone-900 border-2 border-white shadow transition-all duration-300"
                  style={{ left: `${meterPct}%` }}
                />
              </div>
            </div>

            <div className={`rounded-lg px-3.5 py-2 border text-xs sm:text-sm font-bold ${verdict.cls}`}>
              👉 「{wordA.word}」與「{wordB.word}」：{verdict.text}
            </div>

            <div className="text-xs text-stone-500">
              💡 推薦試試看：<strong>國王 × 王子</strong>（同象限 → 正值）、<strong>國王 × 女王</strong>（皇室同但性別反 → 接近 0）、<strong>男人 × 女王</strong>（對角線相反 → 負值）。
            </div>
          </div>
        </div>
      </div>
    </InteractiveCard>
  )
}
