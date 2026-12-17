import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Box, Dices, Sparkles } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'

interface Candidate {
  char: string
  prob: number // percentage
}

interface PromptCase {
  id: string
  label: string
  prompt: string
  candidates: Candidate[]
  othersProb: number
}

const PROMPT_CASES: PromptCase[] = [
  {
    id: 'yushan',
    label: '台灣最高的山是...',
    prompt: '台灣最高的山是',
    candidates: [
      { char: '玉', prob: 78 },
      { char: '雪', prob: 9 },
      { char: '阿', prob: 6 },
      { char: '陽', prob: 3 },
      { char: '貓', prob: 0.1 },
    ],
    othersProb: 3.9,
  },
  {
    id: 'weather',
    label: '今天天氣真...',
    prompt: '今天天氣真',
    candidates: [
      { char: '好', prob: 58 },
      { char: '熱', prob: 21 },
      { char: '冷', prob: 12 },
      { char: '棒', prob: 5 },
      { char: '桌', prob: 0.1 },
    ],
    othersProb: 3.9,
  },
  {
    id: 'report',
    label: '寫完報告好想...',
    prompt: '熬夜寫完期末報告，我好想',
    candidates: [
      { char: '睡', prob: 62 },
      { char: '休', prob: 18 },
      { char: '吃', prob: 11 },
      { char: '玩', prob: 5 },
      { char: '筆', prob: 0.1 },
    ],
    othersProb: 3.9,
  },
]

export function NextTokenClassificationDemo() {
  const [caseId, setCaseId] = useState<string>(PROMPT_CASES[0].id)
  const [pickedChar, setPickedChar] = useState<string | null>(null)

  const currentCase = PROMPT_CASES.find((c) => c.id === caseId) ?? PROMPT_CASES[0]
  const topChar = currentCase.candidates[0].char
  const activeChar = pickedChar ?? topChar

  const handleSelectCase = (id: string) => {
    setCaseId(id)
    setPickedChar(null)
  }

  // Weighted random sampling from top candidates
  const handleSample = () => {
    const pool = currentCase.candidates.slice(0, 4)
    const total = pool.reduce((s, c) => s + c.prob, 0)
    let r = Math.random() * total
    for (const c of pool) {
      r -= c.prob
      if (r <= 0) {
        setPickedChar(c.char)
        return
      }
    }
    setPickedChar(pool[0].char)
  }

  return (
    <InteractiveCard
      onReset={() => {
        setCaseId(PROMPT_CASES[0].id)
        setPickedChar(null)
      }}
    >
      {/* Prompt Case Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-stone-500">切換上文：</span>
          {PROMPT_CASES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectCase(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                item.id === caseId
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSample}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition shadow-xs cursor-pointer"
        >
          <Dices className="w-4 h-4" />
          依機率抽一個下一個字
        </button>
      </div>

      {/* Left -> Center -> Right Pipeline */}
      <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row items-center gap-4">
          {/* LEFT: Input Context */}
          <div className="w-full lg:flex-4 rounded-xl bg-white border border-stone-200 p-4 shadow-2xs">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-2">
              INPUT（目前的句子）
            </div>
            <div className="text-base sm:text-lg font-bold text-stone-900 leading-relaxed">
              「{currentCase.prompt}
              <motion.span
                key={`${caseId}-${activeChar}`}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex items-center justify-center min-w-9 h-9 mx-1 px-2 rounded-lg bg-blue-600 text-white"
              >
                {activeChar}
              </motion.span>
              」
            </div>
            <p className="text-xs text-stone-400 mt-3">
              點擊右側任意候選字，或按「依機率抽一個」看看接起來的感覺！
            </p>
          </div>

          <ArrowRight className="w-6 h-6 text-stone-400 shrink-0 rotate-90 lg:rotate-0" />

          {/* CENTER: Black Box doing huge multi-class classification */}
          <div className="w-full lg:flex-3">
            <div className="rounded-2xl bg-stone-900 text-white border-2 border-violet-500/80 p-5 text-center shadow-md">
              <div className="w-12 h-12 rounded-xl bg-violet-500/20 border border-violet-400/30 flex items-center justify-center mx-auto mb-2.5">
                <Box className="w-7 h-7 text-violet-300" />
              </div>
              <div className="font-extrabold text-base">魔術黑盒子</div>
              <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-500/20 border border-violet-400/30 text-violet-200 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Multi-class Classification
              </div>
              <p className="text-xs text-stone-400 mt-2 leading-snug">
                從整本字庫 <strong className="text-white">50,000+</strong> 個選項中挑出下一個字！
              </p>
            </div>
          </div>

          <ArrowRight className="w-6 h-6 text-stone-400 shrink-0 rotate-90 lg:rotate-0" />

          {/* RIGHT: Probability Distribution over Single Characters */}
          <div className="w-full lg:flex-5 rounded-xl bg-white border border-stone-200 p-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400">
                OUTPUT（每個候選字的機率）
              </span>
              <span className="text-[11px] font-mono text-stone-400">
                總和 = 100%
              </span>
            </div>

            <div className="space-y-2.5">
              {currentCase.candidates.map((cand) => {
                const isSelected = cand.char === activeChar
                return (
                  <button
                    key={`${caseId}-${cand.char}`}
                    type="button"
                    onClick={() => setPickedChar(cand.char)}
                    className={`w-full text-left p-2 rounded-lg border transition cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/80 border-blue-400'
                        : 'bg-stone-50/50 border-transparent hover:border-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                      <span
                        className={
                          isSelected
                            ? 'font-extrabold text-blue-900'
                            : 'font-medium text-stone-700'
                        }
                      >
                        「{cand.char}」
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          isSelected ? 'text-blue-700' : 'text-stone-500'
                        }`}
                      >
                        {cand.prob}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-200/80 overflow-hidden">
                      <motion.div
                        key={`${caseId}-${cand.char}-bar`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(1.5, cand.prob)}%` }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className={`h-full rounded-full ${
                          isSelected ? 'bg-blue-600' : 'bg-stone-400/70'
                        }`}
                      />
                    </div>
                  </button>
                )
              })}

              {/* The rest of the vocabulary */}
              <div className="pt-2 border-t border-dashed border-stone-200 flex items-center justify-between text-xs text-stone-400 px-2">
                <span>⋯ 字庫裡其餘 49,995 個字（含 &lt;停止符號&gt;）</span>
                <span className="font-mono">{currentCase.othersProb}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </InteractiveCard>
  )
}
