import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Dices, Plus, Eye, Sparkles, ArrowRight } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'

const STARTER_WORDS = [
  '蘋果',
  '台北',
  '牛奶',
  '咖啡',
  '火箭',
  '大學',
  '太陽',
  '珍珠',
  '貓咪',
  '高鐵',
]

const SAMPLE_CHAINS: Record<string, string[]> = {
  蘋果: ['蘋果', '果汁', '汁液', '液晶', '晶片', '片刻'],
  台北: ['台北', '北極', '極光', '光線', '線索', '索取'],
  牛奶: ['牛奶', '奶茶', '茶葉', '葉片', '片段', '段落'],
  咖啡: ['咖啡', '啡色', '色彩', '彩虹', '紅豆', '豆漿'],
  火箭: ['火箭', '箭頭', '頭髮', '發現', '現實', '實驗'],
  大學: ['大學', '學生', '生活', '活動', '動物', '物理'],
  太陽: ['太陽', '陽台', '台灣', '灣區', '區域', '域外'],
  珍珠: ['珍珠', '珠寶', '寶石', '石頭', '頭腦', '腦袋'],
  貓咪: ['貓咪', '咪咕', '咕嚕', '嚕啦', '啦啦', '啦隊'],
  高鐵: ['高鐵', '鐵路', '路口', '口袋', '袋鼠', '鼠標'],
}

export function WordChainGameDemo() {
  const [starterIdx, setStarterIdx] = useState(0)
  const [chain, setChain] = useState<string[]>([STARTER_WORDS[0]])
  const [inputValue, setInputValue] = useState('')
  const [showReview, setShowReview] = useState(false)

  const lastWord = chain[chain.length - 1]
  const lastChar = lastWord.slice(-1)

  const handleRandomStarter = () => {
    const nextIdx = (starterIdx + 1 + Math.floor(Math.random() * (STARTER_WORDS.length - 1))) % STARTER_WORDS.length
    setStarterIdx(nextIdx)
    setChain([STARTER_WORDS[nextIdx]])
    setInputValue('')
    setShowReview(false)
  }

  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = inputValue.trim()
    if (!trimmed) return
    setChain((prev) => [...prev, trimmed])
    setInputValue('')
    setShowReview(false)
  }

  const handleFillExample = () => {
    const sample = SAMPLE_CHAINS[chain[0]] ?? SAMPLE_CHAINS['蘋果']
    setChain(sample)
    setInputValue('')
    setShowReview(true)
  }

  const handleReset = () => {
    setChain([STARTER_WORDS[starterIdx]])
    setInputValue('')
    setShowReview(false)
  }

  return (
    <InteractiveCard onReset={handleReset}>
      {/* Top Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRandomStarter}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-stone-900 text-white hover:bg-stone-800 transition shadow-xs cursor-pointer"
          >
            <Dices className="w-4 h-4" />
            隨機換一個起始詞
          </button>
          <button
            type="button"
            onClick={handleFillExample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-stone-100 text-stone-700 border border-stone-200 hover:bg-stone-200/70 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            一鍵填入範例接龍
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowReview((v) => !v)}
          disabled={chain.length < 2}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            showReview
              ? 'bg-violet-600 text-white hover:bg-violet-700'
              : 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs'
          }`}
        >
          <Eye className="w-4 h-4" />
          {showReview ? '收起回顧分析' : '玩完了！回顧接龍紀錄'}
        </button>
      </div>

      {/* Live Word Chain Display */}
      <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5 mb-4">
        <div className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-3">
          目前接龍進度（已接 {chain.length} 個詞）
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {chain.map((word, idx) => {
            const isLast = idx === chain.length - 1
            return (
              <div key={`${word}-${idx}`} className="flex items-center gap-2">
                <motion.div
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`px-3.5 py-2 rounded-xl font-bold text-base sm:text-lg border-2 ${
                    idx === 0
                      ? 'bg-stone-900 text-white border-stone-900'
                      : isLast
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-stone-800 border-stone-200'
                  }`}
                >
                  {word.slice(0, -1)}
                  <span
                    className={
                      isLast
                        ? 'underline decoration-amber-300 decoration-2 underline-offset-4 text-amber-200'
                        : ''
                    }
                  >
                    {word.slice(-1)}
                  </span>
                </motion.div>
                {!isLast && <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />}
              </div>
            )
          })}
        </div>
      </div>

      {/* Input form to keep chaining */}
      <form onSubmit={handleAddWord} className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1 flex items-center gap-2 rounded-xl bg-white border-2 border-stone-200 focus-within:border-blue-500 px-3.5 py-2 transition">
          <span className="text-xs sm:text-sm font-bold text-stone-500 shrink-0">
            請接「<strong className="text-blue-700 text-base">{lastChar}</strong>」開頭的詞：
          </span>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`例如：${lastChar}...`}
            className="flex-1 min-w-0 bg-transparent text-stone-900 font-semibold text-sm sm:text-base outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!inputValue.trim()}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm sm:text-base hover:bg-blue-700 disabled:opacity-40 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          接上去
        </button>
      </form>

      {/* Review & Coherence Revelation */}
      <AnimatePresence>
        {showReview && chain.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-5 rounded-2xl border-2 border-violet-300 bg-violet-50/70 p-4 sm:p-5 space-y-3"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-violet-700">
              回顧剛剛的接龍紀錄
            </div>
            <div className="rounded-xl bg-white border border-violet-200 px-4 py-3 text-base sm:text-lg font-bold text-stone-900 leading-relaxed">
              「{chain.join(' → ')}」
            </div>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
              你有沒有發現？單看相鄰的兩個詞都很合理（例如「{chain[0]} → {chain[1]}」），但把整串擺在一起看，<strong>完全沒有主題、也不像一段連貫的句子</strong>——因為每一步都<strong>只盯著上一個字</strong>，早就忘了開頭在講什麼！
            </p>
            <p className="text-sm sm:text-base text-violet-950 font-semibold">
              👉 <strong>自注意力機制（Self-Attention）</strong>，就是讓大語言模型在接下一個字時，能夠回頭「同時關照整段上文」，徹底解決連貫性問題的關鍵突破！
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </InteractiveCard>
  )
}
