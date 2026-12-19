import { useState } from 'react'
import { motion } from 'framer-motion'
import { Eye } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'

interface PassageChunk {
  id: string
  text: string
  isPunct?: boolean
}

const PASSAGE: PassageChunk[] = [
  { id: 'xiaoming', text: '小明' },
  { id: 'yesterday', text: '昨天早上從' },
  { id: 'taipei', text: '台北' },
  { id: 'hsr', text: '搭高鐵出發，' },
  { id: 'bought', text: '途中他在車上買了一個' },
  { id: 'bento', text: '排骨便當' },
  { id: 'and', text: '和一杯' },
  { id: 'coffee', text: '冰美式' },
  { id: 'anime', text: '，還順便看完了兩集動漫，' },
  { id: 'arrived', text: '最後抵達' },
  { id: 'kaohsiung', text: '高雄' },
  { id: 'hotel', text: '的飯店辦完入住。' },
]

interface FocusQuery {
  id: string
  questionLabel: string
  promptHighlight: string
  weights: Record<string, number> // percentage 0..100
  insight: string
}

const FOCUS_QUERIES: FocusQuery[] = [
  {
    id: 'where',
    questionLabel: '關注「在哪個城市？」',
    promptHighlight: '請問：他現在「在哪個城市」？',
    weights: {
      kaohsiung: 74,
      arrived: 11,
      taipei: 8,
      hotel: 4,
      xiaoming: 2,
      bento: 0.3,
      coffee: 0.3,
      anime: 0.4,
    },
    insight:
      '當我們問「現在在哪個城市」時，注意力會強烈鎖定在「最後抵達」與「高雄」(74%)；中間買排骨便當、喝冰美式、看動漫那些細節幾乎完全被忽略！',
  },
  {
    id: 'who',
    questionLabel: '關注代名詞「他」',
    promptHighlight: '請問：「他」現在在哪個城市？',
    weights: {
      xiaoming: 86,
      bought: 5,
      yesterday: 4,
      arrived: 3,
      kaohsiung: 1,
      bento: 0.3,
      coffee: 0.3,
      anime: 0.4,
    },
    insight:
      '當模型讀到代名詞「他」時，必須把絕大部分注意力拉回文章最開頭的「小明」(86%)，才知道這個「他」指得是誰！',
  },
  {
    id: 'food',
    questionLabel: '關注「吃了什麼？」',
    promptHighlight: '請問：小明在車上「吃了什麼」？',
    weights: {
      bento: 48,
      coffee: 39,
      bought: 9,
      xiaoming: 2,
      kaohsiung: 0.5,
      taipei: 0.5,
      anime: 1,
    },
    insight:
      '換一個關注點（問車上吃了什麼），注意力權重就會瞬間重新分配到「排骨便當」(48%) 與「冰美式」(39%)，原本最重要的「高雄」反而變得不重要了！',
  },
]

export function AttentionIntuitionDemo() {
  const [queryId, setQueryId] = useState<string>(FOCUS_QUERIES[0].id)
  const current = FOCUS_QUERIES.find((q) => q.id === queryId) ?? FOCUS_QUERIES[0]

  const topEntries = Object.entries(current.weights)
    .map(([id, pct]) => ({
      id,
      pct,
      text: PASSAGE.find((p) => p.id === id)?.text ?? id,
    }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4)

  return (
    <InteractiveCard onReset={() => setQueryId(FOCUS_QUERIES[0].id)}>
      {/* Focus Query Switcher */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-xs font-bold text-stone-500 mr-1 flex items-center gap-1">
          <Eye className="w-3.5 h-3.5 text-blue-600" />
          切換我們正在關注的問題：
        </span>
        {FOCUS_QUERIES.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => setQueryId(q.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold border transition cursor-pointer ${
              q.id === queryId
                ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            {q.questionLabel}
          </button>
        ))}
      </div>

      {/* Highlighted Passage */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-stone-400">
          上文段落（底色越深 ＝ 模型分配越多「注意力權重」）
        </div>

        <p className="text-base sm:text-xl leading-[2.1] text-stone-800 font-medium">
          {PASSAGE.map((chunk) => {
            const w = current.weights[chunk.id] ?? 0
            // Map weight 0..86 to clean alpha highlight
            const isHot = w >= 20
            const isWarm = w >= 5 && w < 20
            return (
              <motion.span
                key={chunk.id}
                animate={{
                  backgroundColor: isHot
                    ? `rgba(37, 99, 235, ${Math.min(0.88, 0.25 + (w / 100) * 0.85)})`
                    : isWarm
                      ? 'rgba(59, 130, 246, 0.18)'
                      : 'rgba(245, 245, 244, 0)',
                  color: isHot ? '#ffffff' : w < 2 ? '#a8a29e' : '#1c1917',
                }}
                transition={{ duration: 0.35 }}
                className={`inline-block rounded-lg px-1 mx-0.5 transition-colors ${
                  isHot ? 'font-black px-2 shadow-2xs' : isWarm ? 'font-bold px-1.5' : ''
                }`}
              >
                {chunk.text}
                {w >= 8 && (
                  <span
                    className={`ml-1 font-mono text-[11px] px-1.5 py-0.5 rounded ${
                      isHot ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {Math.round(w)}%
                  </span>
                )}
              </motion.span>
            )
          })}
        </p>

        {/* Question Banner */}
        <div className="pt-3 border-t border-dashed border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 font-bold text-sm sm:text-base">
            <span>{current.promptHighlight}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-stone-400">最高關注前 3 名：</span>
            {topEntries.slice(0, 3).map((item) => (
              <span
                key={item.id}
                className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 font-bold"
              >
                {item.text} {Math.round(item.pct)}%
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs sm:text-sm text-stone-700 bg-blue-50/60 rounded-xl px-4 py-3 border border-blue-200/70 leading-relaxed">
        💡 {current.insight}
      </p>
    </InteractiveCard>
  )
}
