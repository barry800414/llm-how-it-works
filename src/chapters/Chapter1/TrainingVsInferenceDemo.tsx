import { useState, useEffect, useRef, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  Shuffle,
  Lock,
  Sliders,
  StepForward,
  AlertTriangle,
  Crosshair,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'

interface StudentPoint {
  id: number
  hours: number // x1: 0..14 hours/week
  attendance: number // 0..100 %  (x2 = attendance / 100, i.e., 0.00..1.00)
  passed: 0 | 1
}

const HISTORICAL_STUDENTS: StudentPoint[] = [
  // Pass (1)
  { id: 1, hours: 10.5, attendance: 88, passed: 1 },
  { id: 2, hours: 12.0, attendance: 92, passed: 1 },
  { id: 3, hours: 8.5, attendance: 82, passed: 1 },
  { id: 4, hours: 9.2, attendance: 68, passed: 1 },
  { id: 5, hours: 11.4, attendance: 75, passed: 1 },
  { id: 6, hours: 7.0, attendance: 90, passed: 1 },
  { id: 7, hours: 6.2, attendance: 85, passed: 1 },
  { id: 8, hours: 13.0, attendance: 60, passed: 1 },
  { id: 9, hours: 8.0, attendance: 72, passed: 1 },
  { id: 10, hours: 9.8, attendance: 95, passed: 1 },
  { id: 11, hours: 5.5, attendance: 94, passed: 1 },
  { id: 12, hours: 11.8, attendance: 54, passed: 1 },
  { id: 13, hours: 7.6, attendance: 78, passed: 1 },
  // Not Pass (0)
  { id: 14, hours: 2.0, attendance: 30, passed: 0 },
  { id: 15, hours: 3.5, attendance: 42, passed: 0 },
  { id: 16, hours: 1.5, attendance: 55, passed: 0 },
  { id: 17, hours: 4.2, attendance: 25, passed: 0 },
  { id: 18, hours: 5.0, attendance: 38, passed: 0 },
  { id: 19, hours: 2.8, attendance: 65, passed: 0 },
  { id: 20, hours: 6.2, attendance: 22, passed: 0 },
  { id: 21, hours: 4.6, attendance: 52, passed: 0 },
  { id: 22, hours: 1.2, attendance: 18, passed: 0 },
  { id: 23, hours: 3.1, attendance: 74, passed: 0 },
  { id: 24, hours: 7.4, attendance: 28, passed: 0 },
  { id: 25, hours: 5.8, attendance: 46, passed: 0 },
  { id: 26, hours: 2.4, attendance: 48, passed: 0 },
]

const PRESET_NEW_STUDENTS = [
  { name: '認真小華', tag: 'x₁=11, x₂=0.90', hours: 11, attendance: 90 },
  { name: '抱佛腳小明', tag: 'x₁=3, x₂=0.35', hours: 3, attendance: 35 },
  { name: '邊緣小美', tag: 'x₁=6.5, x₂=0.60', hours: 6.5, attendance: 60 },
]

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z))
}

// Chart geometry
const PAD_L = 56
const PAD_R = 20
const PAD_T = 20
const PAD_B = 48
const SVG_W = 470
const SVG_H = 350
const PLOT_W = SVG_W - PAD_L - PAD_R
const PLOT_H = SVG_H - PAD_T - PAD_B

// x1 in [0..14], x2 in [0..1]
function toSvgX(x1: number) {
  return PAD_L + (x1 / 14) * PLOT_W
}
function toSvgY(x2: number) {
  return PAD_T + (1 - x2) * PLOT_H
}

interface Params {
  w1: number
  w2: number
  b: number
}

// Deliberately wrong initial line so Training shows dramatic learning
const INITIAL_PARAMS: Params = { w1: -0.35, w2: 2.0, b: 0.5 }

function formatSigned(val: number) {
  return val >= 0 ? `+ ${val.toFixed(2)}` : `- ${Math.abs(val).toFixed(2)}`
}

export function TrainingVsInferenceDemo() {
  const [mode, setMode] = useState<'training' | 'inference'>('training')
  const [params, setParams] = useState<Params>(INITIAL_PARAMS)
  const [stepCount, setStepCount] = useState(0)
  const [isAutoTraining, setIsAutoTraining] = useState(false)
  const [newStudent, setNewStudent] = useState({ hours: 11, attendance: 90 })
  const svgRef = useRef<SVGSVGElement | null>(null)

  // Compute accuracy on historical data using exact formula: score = w1*x1 + w2*x2 + b
  const metrics = useMemo(() => {
    let correct = 0
    for (const s of HISTORICAL_STUDENTS) {
      const x1 = s.hours
      const x2 = s.attendance / 100
      const score = params.w1 * x1 + params.w2 * x2 + params.b
      const pred = score > 0 ? 1 : 0
      if (pred === s.passed) correct++
    }
    return {
      accuracy: Math.round((correct / HISTORICAL_STUDENTS.length) * 100),
      correctCount: correct,
    }
  }, [params])

  // Gradient descent directly on raw (x1=hours, x2=attendance/100) with per-feature step scale
  const runGradientStep = (steps = 1) => {
    setParams((prev) => {
      let { w1, w2, b } = prev
      const n = HISTORICAL_STUDENTS.length
      const lrW1 = 0.03
      const lrW2 = 1.1
      const lrB = 0.75

      for (let k = 0; k < steps; k++) {
        let dw1 = 0
        let dw2 = 0
        let db = 0
        for (const s of HISTORICAL_STUDENTS) {
          const x1 = s.hours
          const x2 = s.attendance / 100
          const p = sigmoid(w1 * x1 + w2 * x2 + b)
          const err = p - s.passed
          dw1 += err * x1
          dw2 += err * x2
          db += err
        }
        w1 = Math.max(-2, Math.min(2, w1 - (lrW1 * dw1) / n))
        w2 = Math.max(-12, Math.min(12, w2 - (lrW2 * dw2) / n))
        b = Math.max(-15, Math.min(15, b - (lrB * db) / n))
      }
      return { w1, w2, b }
    })
    setStepCount((c) => c + steps)
  }

  useEffect(() => {
    if (!isAutoTraining || mode !== 'training') return
    if (stepCount >= 160) {
      setIsAutoTraining(false)
      return
    }
    const timer = window.setInterval(() => runGradientStep(2), 50)
    return () => window.clearInterval(timer)
  }, [isAutoTraining, mode, stepCount])

  const handleSwitchMode = (nextMode: 'training' | 'inference') => {
    if (nextMode === 'inference') setIsAutoTraining(false)
    setMode(nextMode)
  }

  const handleRandomize = () => {
    setIsAutoTraining(false)
    setStepCount(0)
    const rand = (min: number, max: number) =>
      Number((min + Math.random() * (max - min)).toFixed(2))
    setParams({
      w1: rand(-0.6, 0.3),
      w2: rand(-4, 4),
      b: rand(-3, 3),
    })
  }

  const handleReset = () => {
    setIsAutoTraining(false)
    setStepCount(0)
    setParams(INITIAL_PARAMS)
    setMode('training')
    setNewStudent({ hours: 11, attendance: 90 })
  }

  // Decision boundary line w1 * x1 + w2 * x2 + b = 0 inside box [0..14] x [0..1]
  const boundaryLine = useMemo(() => {
    const { w1, w2, b } = params
    const pts: Array<[number, number]> = []
    if (Math.abs(w2) > 1e-4) {
      const yAt0 = -b / w2
      if (yAt0 >= 0 && yAt0 <= 1) pts.push([0, yAt0])
      const yAt14 = -(w1 * 14 + b) / w2
      if (yAt14 >= 0 && yAt14 <= 1) pts.push([14, yAt14])
    }
    if (Math.abs(w1) > 1e-4) {
      const xAt0 = -b / w1
      if (xAt0 > 0 && xAt0 < 14) pts.push([xAt0, 0])
      const xAt1 = -(w2 + b) / w1
      if (xAt1 > 0 && xAt1 < 14) pts.push([xAt1, 1])
    }
    if (pts.length < 2) return null
    return { x1: pts[0][0], y1: pts[0][1], x2: pts[1][0], y2: pts[1][1] }
  }, [params])

  // Shaded Pass (>0) and Not Pass (<0) half-planes clipped to [0..14] x [0..1]
  const decisionPolygons = useMemo(() => {
    const { w1, w2, b } = params
    const box: Array<[number, number]> = [
      [0, 0],
      [14, 0],
      [14, 1],
      [0, 1],
    ]
    const clip = (poly: Array<[number, number]>, sign: 1 | -1) => {
      const out: Array<[number, number]> = []
      const fn = (p: [number, number]) => sign * (w1 * p[0] + w2 * p[1] + b)
      for (let i = 0; i < poly.length; i++) {
        const cur = poly[i]
        const nxt = poly[(i + 1) % poly.length]
        const dCur = fn(cur)
        const dNxt = fn(nxt)
        if (dCur >= 0) out.push(cur)
        if ((dCur >= 0 && dNxt < 0) || (dCur < 0 && dNxt >= 0)) {
          const t = dCur / (dCur - dNxt)
          out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])])
        }
      }
      return out
    }
    const toAttr = (poly: Array<[number, number]>) =>
      poly.map(([x, y]) => `${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`).join(' ')
    return {
      passPoly: toAttr(clip(box, 1)),
      failPoly: toAttr(clip(box, -1)),
    }
  }, [params])

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (mode !== 'inference' || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * SVG_W
    const svgY = ((e.clientY - rect.top) / rect.height) * SVG_H
    const x1 = Math.max(0, Math.min(14, ((svgX - PAD_L) / PLOT_W) * 14))
    const x2 = Math.max(0, Math.min(1, 1 - (svgY - PAD_T) / PLOT_H))
    setNewStudent({
      hours: Number(x1.toFixed(1)),
      attendance: Math.round(x2 * 100),
    })
  }

  // Exact Inference calculation
  const inferX1 = newStudent.hours
  const inferX2 = newStudent.attendance / 100
  const inferScore = params.w1 * inferX1 + params.w2 * inferX2 + params.b
  const inferPass = inferScore > 0

  return (
    <InteractiveCard onReset={handleReset}>
      {/* Top Mode Switcher + Accuracy */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="inline-flex p-1 rounded-xl bg-stone-100 border border-stone-200">
          <button
            type="button"
            onClick={() => handleSwitchMode('training')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              mode === 'training'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sliders className="w-4 h-4" />
            階段一：Training（訓練找參數）
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('inference')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              mode === 'inference'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Lock className="w-4 h-4" />
            階段二：Inference（鎖定做預測）
          </button>
        </div>

        <span className="px-3 py-1.5 rounded-lg bg-stone-100 border border-stone-200 text-stone-700 text-xs sm:text-sm font-mono">
          歷史正確率：
          <strong
            className={
              metrics.accuracy >= 85
                ? 'text-emerald-600'
                : metrics.accuracy >= 65
                  ? 'text-amber-600'
                  : 'text-rose-600'
            }
          >
            {metrics.accuracy}%
          </strong>{' '}
          ({metrics.correctCount}/{HISTORICAL_STUDENTS.length})
        </span>
      </div>

      {/* Prominent Formula & Decision Rule Banner */}
      <div className="mb-5 rounded-xl bg-stone-900 text-stone-100 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="font-mono text-sm sm:text-base leading-relaxed">
          <span className="text-stone-400">score = </span>
          <span className="text-blue-300 font-bold">w₁</span>
          <span className="text-stone-400"> × x₁ + </span>
          <span className="text-blue-300 font-bold">w₂</span>
          <span className="text-stone-400"> × x₂ + </span>
          <span className="text-amber-300 font-bold">b</span>
          <span className="hidden sm:inline text-stone-500 mx-2">|</span>
          <span className="block sm:inline text-xs sm:text-sm text-stone-300 mt-1 sm:mt-0">
            目前參數：
            <strong className="text-blue-300">{params.w1.toFixed(2)}</strong>×x₁{' '}
            <strong className="text-blue-300">{formatSigned(params.w2)}</strong>×x₂{' '}
            <strong className="text-amber-300">{formatSigned(params.b)}</strong>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold shrink-0">
          <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            score &gt; 0 → Pass（歐趴）
          </span>
          <span className="px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30">
            score &lt; 0 → Not Pass（被當）
          </span>
        </div>
      </div>

      {/* Warning if entering inference before training */}
      {mode === 'inference' && metrics.accuracy < 80 && (
        <div className="mb-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-center justify-between gap-3 text-sm text-amber-900">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              目前的參數還沒訓練好（正確率只有 {metrics.accuracy}%），直接做 Inference 預測可能會不準喔！
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setMode('training')
              setIsAutoTraining(true)
            }}
            className="shrink-0 px-3 py-1 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer"
          >
            回去自動訓練
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 2D Plot */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between px-2 mb-1">
              <span className="text-xs font-semibold text-stone-500">
                {mode === 'training'
                  ? '歷史資料分佈（分界線即 score = 0 的位置）'
                  : '✨ 點擊圖表任意位置，放置一位「新同學」立即代入計算！'}
              </span>
              {mode === 'training' && (
                <span className="text-[11px] font-mono text-stone-400">
                  Step #{stepCount}
                </span>
              )}
            </div>

            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              onClick={handleSvgClick}
              className={`w-full h-auto select-none ${
                mode === 'inference' ? 'cursor-crosshair' : ''
              }`}
            >
              <rect
                x={PAD_L}
                y={PAD_T}
                width={PLOT_W}
                height={PLOT_H}
                fill="#fafaf9"
                stroke="#e7e5e4"
              />

              {decisionPolygons.passPoly && (
                <polygon
                  points={decisionPolygons.passPoly}
                  fill="rgba(16, 185, 129, 0.13)"
                />
              )}
              {decisionPolygons.failPoly && (
                <polygon
                  points={decisionPolygons.failPoly}
                  fill="rgba(225, 29, 72, 0.10)"
                />
              )}

              {/* Grid ticks */}
              {[0, 3.5, 7, 10.5, 14].map((hr) => {
                const x = toSvgX(hr)
                return (
                  <g key={hr}>
                    <line
                      x1={x}
                      y1={PAD_T}
                      x2={x}
                      y2={PAD_T + PLOT_H}
                      stroke="#e7e5e4"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={x}
                      y={PAD_T + PLOT_H + 17}
                      textAnchor="middle"
                      className="fill-stone-400 text-[11px] font-mono"
                    >
                      {hr}
                    </text>
                  </g>
                )
              })}
              {[0, 0.25, 0.5, 0.75, 1.0].map((att) => {
                const y = toSvgY(att)
                return (
                  <g key={att}>
                    <line
                      x1={PAD_L}
                      y1={y}
                      x2={PAD_L + PLOT_W}
                      y2={y}
                      stroke="#e7e5e4"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={PAD_L - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-stone-400 text-[11px] font-mono"
                    >
                      {att.toFixed(2)}
                    </text>
                  </g>
                )
              })}

              {/* Axis Labels */}
              <text
                x={PAD_L + PLOT_W / 2}
                y={SVG_H - 6}
                textAnchor="middle"
                className="fill-stone-600 text-[12px] font-semibold"
              >
                x₁：每週讀書時數（0 ~ 14 小時）
              </text>
              <text
                x={14}
                y={PAD_T + PLOT_H / 2}
                textAnchor="middle"
                transform={`rotate(-90 14 ${PAD_T + PLOT_H / 2})`}
                className="fill-stone-600 text-[12px] font-semibold"
              >
                x₂：課堂出席率（0.00 ~ 1.00）
              </text>

              {/* Decision Boundary Line (score = 0) */}
              {boundaryLine && (
                <line
                  x1={toSvgX(boundaryLine.x1)}
                  y1={toSvgY(boundaryLine.y1)}
                  x2={toSvgX(boundaryLine.x2)}
                  y2={toSvgY(boundaryLine.y2)}
                  stroke={mode === 'inference' ? '#0f172a' : '#2563eb'}
                  strokeWidth="3.2"
                  strokeDasharray={mode === 'inference' ? undefined : '7 4'}
                />
              )}

              {/* Historical Points */}
              {HISTORICAL_STUDENTS.map((s) => {
                const cx = toSvgX(s.hours)
                const cy = toSvgY(s.attendance / 100)
                const score = params.w1 * s.hours + params.w2 * (s.attendance / 100) + params.b
                const isMisclassified = (score > 0 ? 1 : 0) !== s.passed
                const opacity = mode === 'inference' ? 0.32 : 1

                return (
                  <g key={s.id} opacity={opacity}>
                    {isMisclassified && mode === 'training' && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={10.5}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="2.2"
                      />
                    )}
                    {s.passed === 1 ? (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={6}
                        fill="#10b981"
                        stroke="#ffffff"
                        strokeWidth="1.8"
                      />
                    ) : (
                      <g transform={`translate(${cx}, ${cy})`}>
                        <circle r={6.4} fill="#fff1f2" stroke="#e11d48" strokeWidth="1.7" />
                        <line x1={-3} y1={-3} x2={3} y2={3} stroke="#e11d48" strokeWidth="1.9" />
                        <line x1={3} y1={-3} x2={-3} y2={3} stroke="#e11d48" strokeWidth="1.9" />
                      </g>
                    )}
                  </g>
                )
              })}

              {/* New Student Target */}
              {mode === 'inference' && (
                <g>
                  <motion.circle
                    cx={toSvgX(inferX1)}
                    cy={toSvgY(inferX2)}
                    r={17}
                    fill={inferPass ? 'rgba(16,185,129,0.22)' : 'rgba(225,29,72,0.22)'}
                    animate={{ scale: [1, 1.25, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <circle
                    cx={toSvgX(inferX1)}
                    cy={toSvgY(inferX2)}
                    r={8}
                    fill="#2563eb"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <text
                    x={toSvgX(inferX1)}
                    y={toSvgY(inferX2) - 14}
                    textAnchor="middle"
                    className="fill-blue-700 text-[12px] font-bold"
                  >
                    新同學
                  </text>
                </g>
              )}
            </svg>

            <div className="mt-2 pt-2 border-t border-stone-100 flex flex-wrap items-center justify-center gap-4 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                Pass（歐趴）
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-100 border border-rose-500 text-rose-600 flex items-center justify-center text-[9px] font-bold">
                  ×
                </span>
                Not Pass（被當）
              </span>
              {mode === 'training' ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-amber-500" />
                  目前分錯的點
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700">
                  <span className="w-3 h-3 rounded-full bg-blue-600" />
                  待預測的新同學
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Controls Panel */}
        <div className="lg:col-span-5 space-y-4">
          {mode === 'training' ? (
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/30 p-4 sm:p-5 space-y-4">
              <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                調整三個參數 (w₁, w₂, b) 讓分界線猜最準
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setIsAutoTraining((v) => !v)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-bold text-white transition shadow-xs cursor-pointer ${
                    isAutoTraining
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isAutoTraining ? (
                    <>
                      <Pause className="w-4 h-4" /> 暫停訓練
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" /> 自動訓練
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoTraining(false)
                    runGradientStep(5)
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <StepForward className="w-4 h-4" /> +5步
                </button>
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-semibold bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" /> 隨機
                </button>
              </div>

              <div className="space-y-3.5 bg-white rounded-xl p-4 border border-stone-200/80">
                <div>
                  <div className="flex justify-between text-xs sm:text-sm font-medium mb-1">
                    <span className="text-stone-700">
                      讀書權重 <code className="font-bold text-blue-700">w₁</code>
                    </span>
                    <span className="font-mono font-bold text-stone-900">
                      {params.w1.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-2}
                    max={2}
                    step={0.05}
                    value={params.w1}
                    onChange={(e) => {
                      setIsAutoTraining(false)
                      setParams((p) => ({ ...p, w1: parseFloat(e.target.value) }))
                    }}
                    className="w-full course-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs sm:text-sm font-medium mb-1">
                    <span className="text-stone-700">
                      出席權重 <code className="font-bold text-blue-700">w₂</code>
                    </span>
                    <span className="font-mono font-bold text-stone-900">
                      {params.w2.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={0.1}
                    value={params.w2}
                    onChange={(e) => {
                      setIsAutoTraining(false)
                      setParams((p) => ({ ...p, w2: parseFloat(e.target.value) }))
                    }}
                    className="w-full course-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs sm:text-sm font-medium mb-1">
                    <span className="text-stone-700">
                      常數偏移 <code className="font-bold text-amber-700">b</code>
                    </span>
                    <span className="font-mono font-bold text-stone-900">
                      {params.b.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={15}
                    step={0.1}
                    value={params.b}
                    onChange={(e) => {
                      setIsAutoTraining(false)
                      setParams((p) => ({ ...p, b: parseFloat(e.target.value) }))
                    }}
                    className="w-full course-slider"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/30 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  帶入新同學資料計算 score
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-800 text-white text-[11px] font-mono">
                  <Lock className="w-3 h-3" /> 參數已鎖定
                </span>
              </div>

              <div>
                <div className="text-xs font-semibold text-stone-600 mb-2 flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-blue-600" />
                  選擇預設新同學（或直接點左圖任意位置）：
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {PRESET_NEW_STUDENTS.map((st) => {
                    const active =
                      Math.abs(newStudent.hours - st.hours) < 0.2 &&
                      Math.abs(newStudent.attendance - st.attendance) < 2
                    return (
                      <button
                        key={st.name}
                        type="button"
                        onClick={() =>
                          setNewStudent({ hours: st.hours, attendance: st.attendance })
                        }
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs sm:text-sm transition cursor-pointer ${
                          active
                            ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <span>{st.name}</span>
                        <span
                          className={
                            active ? 'text-blue-100 font-mono' : 'text-stone-400 font-mono'
                          }
                        >
                          {st.tag}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Exact Step-by-Step Arithmetic */}
              <div className="bg-white rounded-xl p-4 border border-stone-200 space-y-3">
                <div className="font-mono text-xs sm:text-sm bg-stone-900 text-stone-100 rounded-lg p-3.5 space-y-1.5 leading-relaxed">
                  <div className="text-stone-400">
                    x₁ = {inferX1.toFixed(1)}（讀書時數）, x₂ = {inferX2.toFixed(2)}（出席率）
                  </div>
                  <div className="text-blue-300">
                    score = ({params.w1.toFixed(2)})×{inferX1.toFixed(1)} + ({params.w2.toFixed(2)})×{inferX2.toFixed(2)} + ({params.b.toFixed(2)})
                  </div>
                  <div
                    className={`font-bold text-base pt-1 ${
                      inferPass ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    score = {inferScore >= 0 ? '+' : ''}
                    {inferScore.toFixed(2)}{' '}
                    {inferPass ? '> 0' : '< 0'}
                  </div>
                </div>

                <div
                  className={`rounded-xl p-3.5 flex items-center justify-between border ${
                    inferPass
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-rose-50 border-rose-300 text-rose-900'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold opacity-75">
                      {inferPass ? '因為 score > 0' : '因為 score < 0'}
                    </div>
                    <div className="text-lg font-black mt-0.5">
                      {inferPass ? '判定：Pass（歐趴）' : '判定：Not Pass（被當）'}
                    </div>
                  </div>
                  {inferPass ? (
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Takeaway */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-5 border-t border-stone-200/80">
        <div className="rounded-xl bg-blue-50/60 border border-blue-200/70 p-3.5">
          <div className="font-bold text-blue-900 text-sm mb-1">
            Training（訓練）= 用歷史資料找出參數
          </div>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            看著過去的歷史資料，反覆調整 <code className="font-mono font-semibold">w₁, w₂, b</code>，直到公式對歷史資料猜得最準。
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-3.5">
          <div className="font-bold text-emerald-900 text-sm mb-1">
            Inference（推論）= 用學好的參數預測新資料
          </div>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            參數學好鎖定後，把新輸入 <code className="font-mono font-semibold">(x₁, x₂)</code> 帶進公式算出 <code className="font-mono font-semibold">score</code>，大於 0 就 Pass、小於 0 就 Not Pass。
          </p>
        </div>
      </div>
    </InteractiveCard>
  )
}
