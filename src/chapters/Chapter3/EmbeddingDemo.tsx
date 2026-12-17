import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Table2, Compass } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'

export interface WordVec2D {
  id: number
  word: string
  group: 'royal-adult' | 'royal-young' | 'common-adult' | 'common-young'
  // Centered 2D vector in [-1.0, +1.0]:
  // [dim1 (x): 男性(-1) <-> 女性(+1), dim2 (y): 平民(-1) <-> 皇室(+1)]
  vec: [number, number]
}

export const WORDS_2D: WordVec2D[] = [
  { id: 88, word: '國王', group: 'royal-adult', vec: [-0.70, 0.75] },
  { id: 89, word: '女王', group: 'royal-adult', vec: [0.70, 0.75] },
  { id: 62, word: '王子', group: 'royal-young', vec: [-0.45, 0.42] },
  { id: 63, word: '公主', group: 'royal-young', vec: [0.45, 0.42] },
  { id: 41, word: '男人', group: 'common-adult', vec: [-0.70, -0.75] },
  { id: 42, word: '女人', group: 'common-adult', vec: [0.70, -0.75] },
  { id: 24, word: '男孩', group: 'common-young', vec: [-0.45, -0.42] },
  { id: 25, word: '女孩', group: 'common-young', vec: [0.45, -0.42] },
]

const GROUP_COLOR: Record<WordVec2D['group'], { fill: string; halo: string }> = {
  'royal-adult': { fill: '#7c3aed', halo: 'rgba(124, 58, 237, 0.20)' },
  'royal-young': { fill: '#a855f7', halo: 'rgba(168, 85, 247, 0.20)' },
  'common-adult': { fill: '#2563eb', halo: 'rgba(37, 99, 235, 0.20)' },
  'common-young': { fill: '#0ea5e9', halo: 'rgba(14, 165, 233, 0.20)' },
}

const SVG_W = 470
const SVG_H = 360
const PAD_L = 56
const PAD_R = 26
const PAD_T = 24
const PAD_B = 50
const PLOT_W = SVG_W - PAD_L - PAD_R
const PLOT_H = SVG_H - PAD_T - PAD_B

// Map [-1, +1] -> SVG coordinates
function toX(v: number) {
  return PAD_L + ((v + 1) / 2) * PLOT_W
}
function toY(v: number) {
  return PAD_T + ((1 - v) / 2) * PLOT_H
}

function fmt(v: number) {
  return (v >= 0 ? '+' : '') + v.toFixed(2)
}

export function EmbeddingDemo() {
  const [tab, setTab] = useState<'space' | 'table'>('space')
  const [selectedId, setSelectedId] = useState<number>(88) // 國王
  const [showAnalogy, setShowAnalogy] = useState(false)

  const selected = WORDS_2D.find((w) => w.id === selectedId) ?? WORDS_2D[0]
  const king = WORDS_2D.find((w) => w.word === '國王')!
  const queen = WORDS_2D.find((w) => w.word === '女王')!
  const man = WORDS_2D.find((w) => w.word === '男人')!
  const woman = WORDS_2D.find((w) => w.word === '女人')!

  const originX = toX(0)
  const originY = toY(0)

  return (
    <InteractiveCard
      onReset={() => {
        setTab('space')
        setSelectedId(88)
        setShowAnalogy(false)
      }}
    >
      {/* Top Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="inline-flex p-1 rounded-xl bg-stone-100 border border-stone-200">
          <button
            type="button"
            onClick={() => setTab('space')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              tab === 'space'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Compass className="w-4 h-4" />
            物理意義：二維語意座標系
          </button>
          <button
            type="button"
            onClick={() => setTab('table')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              tab === 'table'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Table2 className="w-4 h-4" />
            具體實現：查表矩陣（Lookup Table）
          </button>
        </div>

        {tab === 'space' && (
          <button
            type="button"
            onClick={() => {
              setShowAnalogy((v) => !v)
              setSelectedId(89) // highlight 女王
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition shadow-xs cursor-pointer ${
              showAnalogy
                ? 'bg-violet-600 text-white hover:bg-violet-700'
                : 'bg-violet-50 text-violet-800 border border-violet-300 hover:bg-violet-100'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {showAnalogy ? '隱藏向量加減演示' : '演示：國王 − 男人 + 女人 = 女王'}
          </button>
        )}
      </div>

      {tab === 'space' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Centered -1..+1 2D Coordinate System */}
          <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-2xs">
            <div className="text-xs font-semibold text-stone-500 px-2 mb-1">
              點選座標系上任意一個詞，對照它的二維向量 [x, y]（以原點 0 為中心，有正有負）
            </div>
            <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full h-auto select-none">
              <defs>
                <marker
                  id="arrow-violet-2d"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c3aed" />
                </marker>
                <marker
                  id="arrow-amber-2d"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
                </marker>
                <marker
                  id="arrow-sel-2d"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
                </marker>
              </defs>

              {/* Coordinate Frame */}
              <rect
                x={PAD_L}
                y={PAD_T}
                width={PLOT_W}
                height={PLOT_H}
                fill="#fafaf9"
                stroke="#e7e5e4"
              />

              {/* Grid lines & numeric ticks (-1.0 to +1.0) */}
              {[-1.0, -0.5, 0.0, 0.5, 1.0].map((v) => (
                <g key={v}>
                  <line
                    x1={toX(v)}
                    y1={PAD_T}
                    x2={toX(v)}
                    y2={PAD_T + PLOT_H}
                    stroke={v === 0 ? '#a8a29e' : '#e7e5e4'}
                    strokeWidth={v === 0 ? 1.5 : 1}
                    strokeDasharray={v === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={toX(v)}
                    y={PAD_T + PLOT_H + 17}
                    textAnchor="middle"
                    className="fill-stone-400 text-[11px] font-mono"
                  >
                    {v === 0 ? '0.0' : v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1)}
                  </text>

                  <line
                    x1={PAD_L}
                    y1={toY(v)}
                    x2={PAD_L + PLOT_W}
                    y2={toY(v)}
                    stroke={v === 0 ? '#a8a29e' : '#e7e5e4'}
                    strokeWidth={v === 0 ? 1.5 : 1}
                    strokeDasharray={v === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={PAD_L - 8}
                    y={toY(v) + 4}
                    textAnchor="end"
                    className="fill-stone-400 text-[11px] font-mono"
                  >
                    {v === 0 ? '0.0' : v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1)}
                  </text>
                </g>
              ))}

              {/* Axis Titles */}
              <text
                x={PAD_L + PLOT_W / 2}
                y={SVG_H - 8}
                textAnchor="middle"
                className="fill-stone-700 text-[12px] font-bold"
              >
                維度 1 (x)：偏男性 (-1.0) ← 0 → 偏女性 (+1.0)
              </text>
              <text
                x={15}
                y={PAD_T + PLOT_H / 2}
                textAnchor="middle"
                transform={`rotate(-90 15 ${PAD_T + PLOT_H / 2})`}
                className="fill-stone-700 text-[12px] font-bold"
              >
                維度 2 (y)：平民 (-1.0) ← 0 → 皇室 (+1.0)
              </text>

              {/* Origin vector arrow & projection lines for currently selected word */}
              {!showAnalogy && (
                <g>
                  <line
                    x1={originX}
                    y1={originY}
                    x2={toX(selected.vec[0])}
                    y2={toY(selected.vec[1])}
                    stroke="#2563eb"
                    strokeWidth="2.4"
                    opacity={0.75}
                    markerEnd="url(#arrow-sel-2d)"
                  />
                  <line
                    x1={toX(selected.vec[0])}
                    y1={toY(selected.vec[1])}
                    x2={toX(selected.vec[0])}
                    y2={originY}
                    stroke="#2563eb"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    opacity={0.55}
                  />
                  <line
                    x1={originX}
                    y1={toY(selected.vec[1])}
                    x2={toX(selected.vec[0])}
                    y2={toY(selected.vec[1])}
                    stroke="#2563eb"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    opacity={0.55}
                  />
                </g>
              )}

              {/* Vector Analogy Arrows: King - Man + Woman = Queen */}
              {showAnalogy && (
                <motion.g
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                >
                  {/* Man -> King */}
                  <line
                    x1={toX(man.vec[0])}
                    y1={toY(man.vec[1]) - 10}
                    x2={toX(king.vec[0])}
                    y2={toY(king.vec[1]) + 13}
                    stroke="#7c3aed"
                    strokeWidth="3"
                    markerEnd="url(#arrow-violet-2d)"
                  />
                  <text
                    x={toX(man.vec[0]) + 10}
                    y={originY - 12}
                    className="fill-violet-700 text-[11px] font-bold"
                  >
                    + [0, +1.50]
                  </text>

                  {/* Woman -> Queen */}
                  <line
                    x1={toX(woman.vec[0])}
                    y1={toY(woman.vec[1]) - 10}
                    x2={toX(queen.vec[0])}
                    y2={toY(queen.vec[1]) + 13}
                    stroke="#7c3aed"
                    strokeWidth="3"
                    strokeDasharray="6 3"
                    markerEnd="url(#arrow-violet-2d)"
                  />
                  <text
                    x={toX(woman.vec[0]) - 10}
                    y={originY - 12}
                    textAnchor="end"
                    className="fill-violet-700 text-[11px] font-bold"
                  >
                    同方向 → 女王！
                  </text>

                  {/* Man -> Woman */}
                  <line
                    x1={toX(man.vec[0]) + 12}
                    y1={toY(man.vec[1])}
                    x2={toX(woman.vec[0]) - 14}
                    y2={toY(woman.vec[1])}
                    stroke="#d97706"
                    strokeWidth="2.4"
                    strokeDasharray="4 4"
                    markerEnd="url(#arrow-amber-2d)"
                  />
                  <text
                    x={originX}
                    y={toY(man.vec[1]) + 18}
                    textAnchor="middle"
                    className="fill-amber-700 text-[11px] font-bold"
                  >
                    + [+1.40, 0]（男 → 女）
                  </text>
                </motion.g>
              )}

              {/* Origin dot */}
              <circle cx={originX} cy={originY} r={3.5} fill="#57534e" />

              {/* Word Points */}
              {WORDS_2D.map((w) => {
                const cx = toX(w.vec[0])
                const cy = toY(w.vec[1])
                const isSelected = w.id === selectedId
                const col = GROUP_COLOR[w.group]
                return (
                  <g
                    key={w.id}
                    onClick={() => setSelectedId(w.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <motion.circle
                        cx={cx}
                        cy={cy}
                        r={17}
                        fill={col.halo}
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 9 : 7}
                      fill={col.fill}
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                    <text
                      x={cx}
                      y={cy - 12}
                      textAnchor="middle"
                      className={`text-[13px] ${
                        isSelected
                          ? 'fill-stone-900 font-black'
                          : 'fill-stone-700 font-bold'
                      }`}
                    >
                      {w.word}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Right: Centered -1..+1 Vector Details */}
          <div className="lg:col-span-5 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xl font-black text-stone-900">
                「{selected.word}」
              </span>
              <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-stone-200 text-stone-700 font-bold">
                Token ID #{selected.id}
              </span>
            </div>

            <div className="font-mono bg-stone-900 text-stone-100 rounded-xl p-3.5 space-y-1">
              <div className="text-stone-400 text-xs">
                對應的二維向量 [x, y]：
              </div>
              <div className="text-lg font-bold text-blue-300">
                [{fmt(selected.vec[0])}, {fmt(selected.vec[1])}]
              </div>
            </div>

            {/* Bipolar centered bars (-1..0..+1) */}
            <div className="space-y-3.5 bg-white rounded-xl p-4 border border-stone-200/80">
              {[
                {
                  label: '維度 1 (x)：男性(-1) ↔ 女性(+1)',
                  val: selected.vec[0],
                  color: 'bg-blue-600',
                  textColor: 'text-blue-700',
                },
                {
                  label: '維度 2 (y)：平民(-1) ↔ 皇室(+1)',
                  val: selected.vec[1],
                  color: 'bg-violet-600',
                  textColor: 'text-violet-700',
                },
              ].map((row) => {
                const widthPct = Math.abs(row.val) * 50
                const leftPct = row.val >= 0 ? 50 : 50 - widthPct
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-stone-700">{row.label}</span>
                      <span className={`font-mono font-bold ${row.textColor}`}>
                        {fmt(row.val)}
                      </span>
                    </div>
                    <div className="relative h-2.5 rounded-full bg-stone-200/80 overflow-hidden">
                      <div className="absolute left-1/2 top-0 bottom-0 w-[1.5px] bg-stone-400 z-10" />
                      <motion.div
                        key={`${selected.id}-${row.label}`}
                        initial={{ width: 0, left: '50%' }}
                        animate={{ width: `${widthPct}%`, left: `${leftPct}%` }}
                        transition={{ duration: 0.35 }}
                        className={`absolute top-0 bottom-0 rounded-full ${row.color}`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {showAnalogy && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl bg-violet-50 border border-violet-200 p-3.5 font-mono text-xs sm:text-sm text-violet-950 space-y-1"
              >
                <div className="font-sans font-bold text-violet-800 text-xs mb-1">
                  用二維向量直接做加減：
                </div>
                <div>國王 [-0.70, +0.75] − 男人 [-0.70, -0.75]</div>
                <div>+ 女人 [+0.70, -0.75]</div>
                <div className="font-black text-violet-700 pt-1">
                  = [+0.70, +0.75] → 正好是「女王」！
                </div>
              </motion.div>
            )}

            <p className="text-xs text-stone-500 leading-relaxed">
              💡 這裡以原點 0 為中心（-1 ~ +1），跟真實大語言模型裡「有正有負」的向量一樣！實務上 GPT-2 用 <strong>768 維</strong>，現代大型模型達 <strong>4,096 維以上</strong>。
            </p>
          </div>
        </div>
      ) : (
        /* Implementation Tab: Exact -1..+1 Lookup Table */
        <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-stone-500 mr-1">
              點選輸入的 Token ID（查表取出那一列）：
            </span>
            {WORDS_2D.slice(0, 6).map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedId(w.id)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  w.id === selectedId
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                #{w.id} ({w.word})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 rounded-xl bg-white border border-stone-200 overflow-x-auto shadow-2xs">
              <div className="px-4 py-2.5 bg-stone-100 border-b border-stone-200 flex items-center justify-between text-xs font-mono text-stone-600">
                <span className="font-bold">Embedding 查詢矩陣 (Lookup Table)</span>
                <span>形狀：V × d（此處 d = 2）</span>
              </div>
              <table className="w-full text-xs sm:text-sm font-mono">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-400 text-left">
                    <th className="py-2 px-3">Token ID</th>
                    <th className="py-2 px-2">詞</th>
                    <th className="py-2 px-2">dim 1 (x)</th>
                    <th className="py-2 px-2">dim 2 (y)</th>
                  </tr>
                </thead>
                <tbody>
                  {WORDS_2D.slice(0, 6).map((w) => {
                    const active = w.id === selectedId
                    return (
                      <tr
                        key={w.id}
                        onClick={() => setSelectedId(w.id)}
                        className={`border-b border-stone-100 cursor-pointer transition ${
                          active
                            ? 'bg-blue-600 text-white font-bold'
                            : 'hover:bg-stone-50 text-stone-600'
                        }`}
                      >
                        <td className="py-2 px-3">Row #{w.id}</td>
                        <td className="py-2 px-2 font-sans">{w.word}</td>
                        <td className="py-2 px-2">{fmt(w.vec[0])}</td>
                        <td className="py-2 px-2">{fmt(w.vec[1])}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-blue-50/70 border border-blue-200 p-4 space-y-3">
              <div className="text-xs font-bold text-blue-800 uppercase">
                查表結果（直接抽出一列！）
              </div>
              <div className="text-sm text-stone-700">
                輸入 <strong>Token ID #{selected.id}（「{selected.word}」）</strong>，直接抽出表格第 <strong>{selected.id}</strong> 列：
              </div>
              <motion.div
                key={selected.id}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="font-mono text-sm font-bold bg-stone-900 text-emerald-300 rounded-lg p-3"
              >
                [{fmt(selected.vec[0])}, {fmt(selected.vec[1])}]
              </motion.div>
              <p className="text-xs text-stone-600 leading-relaxed">
                <strong>表裡的數字從哪來？</strong>一開始全是亂數，跟第 1 章的{' '}
                <code className="font-mono">w₁, w₂, b</code> 一樣，是在{' '}
                <strong>Training（訓練）</strong>過程中一起學出來的參數！
              </p>
            </div>
          </div>
        </div>
      )}
    </InteractiveCard>
  )
}
