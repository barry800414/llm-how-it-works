import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, Cpu } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'

interface RealToken {
  display: string
  raw: string
  id: number
  // Real float32 values extracted directly from openai-community/gpt2 wte.weight [50257, 768]
  head: [number, number, number, number, number, number]
  tail: [number, number]
  note?: string
}

interface SentenceExample {
  id: string
  sentence: string
  tag: string
  insight: string
  tokens: RealToken[]
}

const EXAMPLES: SentenceExample[] = [
  {
    id: 'cat-mat',
    sentence: 'The cat sat on the mat.',
    tag: '經典短句（7 Tokens）',
    insight:
      '注意看："The" (#464) 跟 "␣the" (#262) 因為大小寫與前面有無空白，在 GPT-2 辭典裡是兩個不同的 Token ID！符號「␣」代表英文單字前面的空白。',
    tokens: [
      {
        display: 'The',
        raw: 'The',
        id: 464,
        head: [-0.0686, -0.0203, 0.0645, -0.0621, -0.1135, -0.0623],
        tail: [-0.01, 0.0031],
        note: '句首大寫 The（無前導空白）',
      },
      {
        display: '␣cat',
        raw: ' cat',
        id: 3797,
        head: [0.01, 0.0366, 0.164, -0.2185, 0.0285, -0.0979],
        tail: [-0.0411, -0.0695],
        note: '包含前面空白的 " cat"',
      },
      {
        display: '␣sat',
        raw: ' sat',
        id: 3332,
        head: [0.0207, -0.1156, 0.0208, -0.2426, 0.1572, 0.1592],
        tail: [-0.1373, -0.0454],
      },
      {
        display: '␣on',
        raw: ' on',
        id: 319,
        head: [-0.0496, 0.0518, 0.0353, 0.0501, 0.0314, -0.0676],
        tail: [-0.147, 0.0487],
      },
      {
        display: '␣the',
        raw: ' the',
        id: 262,
        head: [-0.0393, 0.005, 0.0421, 0.0398, -0.0362, -0.0548],
        tail: [0.067, -0.0471],
        note: '句中小寫 " the"，和句首 "The" (#464) 是不同 ID',
      },
      {
        display: '␣mat',
        raw: ' mat',
        id: 2603,
        head: [0.2155, -0.1353, -0.1371, -0.1003, 0.074, 0.1172],
        tail: [0.0309, -0.026],
      },
      {
        display: '.',
        raw: '.',
        id: 13,
        head: [0.0466, -0.0113, 0.0283, 0.0464, 0.039, -0.0652],
        tail: [0.0496, 0.0963],
        note: '標點符號本身也是獨立的 Token',
      },
    ],
  },
  {
    id: 'chatgpt',
    sentence: 'I love ChatGPT!',
    tag: '真實 BPE 拆字（6 Tokens）',
    insight:
      'GPT-2 是 2019 年發布的，當時還沒有 "ChatGPT" 這個詞！但靠著 BPE，GPT-2 自動把 "␣ChatGPT" 拆成 "␣Chat" (#24101) + "G" (#38) + "PT" (#11571) 三個子詞，完全不會出錯！',
    tokens: [
      {
        display: 'I',
        raw: 'I',
        id: 40,
        head: [0.1474, -0.0959, 0.143, -0.1062, -0.0123, -0.0959],
        tail: [-0.0625, -0.1131],
      },
      {
        display: '␣love',
        raw: ' love',
        id: 1842,
        head: [-0.1244, -0.1096, -0.0113, 0.0043, -0.0673, 0.0529],
        tail: [0.0967, -0.2077],
      },
      {
        display: '␣Chat',
        raw: ' Chat',
        id: 24101,
        head: [0.0842, 0.0578, 0.2732, 0.0004, 0.1557, 0.1488],
        tail: [0.1814, -0.0251],
        note: 'BPE 子詞 1/3："ChatGPT" 的開頭片段',
      },
      {
        display: 'G',
        raw: 'G',
        id: 38,
        head: [-0.0153, -0.2212, 0.0939, 0.0284, 0.0597, 0.095],
        tail: [0.1126, -0.1275],
        note: 'BPE 子詞 2/3：單一字母 "G"',
      },
      {
        display: 'PT',
        raw: 'PT',
        id: 11571,
        head: [-0.0573, -0.1894, 0.3991, -0.0522, 0.1341, -0.1057],
        tail: [-0.2548, 0.0332],
        note: 'BPE 子詞 3/3：常見字母組合 "PT"',
      },
      {
        display: '!',
        raw: '!',
        id: 0,
        head: [-0.1101, -0.0393, 0.0331, 0.1338, -0.0485, -0.0789],
        tail: [0.0151, 0.0453],
        note: '驚嘆號正好是 GPT-2 辭典裡的 0 號 Token！',
      },
    ],
  },
]

const TOKEN_BADGE_COLORS = [
  'bg-blue-50 border-blue-300 text-blue-900',
  'bg-violet-50 border-violet-300 text-violet-900',
  'bg-emerald-50 border-emerald-300 text-emerald-900',
  'bg-amber-50 border-amber-300 text-amber-900',
  'bg-rose-50 border-rose-300 text-rose-900',
  'bg-sky-50 border-sky-300 text-sky-900',
  'bg-teal-50 border-teal-300 text-teal-900',
]

function formatNum(v: number) {
  return (v >= 0 ? '+' : '') + v.toFixed(4)
}

export function Gpt2RealExampleDemo() {
  const [exampleId, setExampleId] = useState<string>(EXAMPLES[0].id)
  const [selectedIdx, setSelectedIdx] = useState<number>(1)

  const example = EXAMPLES.find((e) => e.id === exampleId) ?? EXAMPLES[0]
  const safeIdx = Math.min(selectedIdx, example.tokens.length - 1)
  const activeToken = example.tokens[safeIdx]

  const handleSelectExample = (id: string) => {
    setExampleId(id)
    setSelectedIdx(id === 'chatgpt' ? 2 : 1)
  }

  return (
    <InteractiveCard
      onReset={() => {
        setExampleId(EXAMPLES[0].id)
        setSelectedIdx(1)
      }}
    >
      {/* Sentence Selector + GPT-2 Spec Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-stone-500">選擇英文句子：</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleSelectExample(ex.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                ex.id === exampleId
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
              }`}
            >
              "{ex.sentence}"
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 border border-stone-200 font-mono text-xs text-stone-600">
          <Cpu className="w-3.5 h-3.5 text-blue-600" />
          真實權重：GPT-2 (124M · 50,257 × 768)
        </span>
      </div>

      {/* Step 1: Raw English Sentence */}
      <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 text-center">
        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-1.5">
          STEP 1 · 原始輸入文字（String）
        </div>
        <div className="font-mono text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
          "{example.sentence}"
        </div>
      </div>

      <div className="flex justify-center my-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-blue-700">
          <ArrowDown className="w-3.5 h-3.5" />
          GPT-2 BPE Tokenizer 切分並查辭典（點選任一 Token 查看細節）
        </div>
      </div>

      {/* Step 2 + Step 3: Horizontally aligned Token Pills -> Vertical Column Vectors */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 overflow-x-auto shadow-2xs">
        <div className="min-w-[600px]">
          {/* Row: Token Pieces & Token IDs */}
          <div className="flex items-stretch gap-2">
            {/* Left axis label column */}
            <div className="w-20 shrink-0 flex flex-col justify-between py-2 text-[11px] font-mono font-bold text-stone-400 text-right pr-2">
              <span>Token</span>
              <span>Token ID</span>
            </div>

            {example.tokens.map((tok, idx) => {
              const isSelected = idx === safeIdx
              const badgeColor = TOKEN_BADGE_COLORS[idx % TOKEN_BADGE_COLORS.length]
              return (
                <button
                  key={`${example.id}-tok-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex-1 min-w-[74px] rounded-xl border-2 p-2.5 text-center transition cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/90 shadow-sm -translate-y-0.5'
                      : `${badgeColor} opacity-85 hover:opacity-100`
                  }`}
                >
                  <div className="font-mono font-extrabold text-sm sm:text-base text-stone-900">
                    {tok.display}
                  </div>
                  <div
                    className={`mt-1.5 inline-block font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/90 text-stone-700 border border-stone-200'
                    }`}
                  >
                    #{tok.id}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Mini downward arrows */}
          <div className="flex items-center gap-2 my-2">
            <div className="w-20 shrink-0 text-right pr-2 text-[10px] font-mono font-bold text-violet-600">
              Embedding ↓
            </div>
            {example.tokens.map((_, idx) => (
              <div key={idx} className="flex-1 min-w-[74px] flex justify-center">
                <ArrowDown
                  className={`w-4 h-4 ${
                    idx === safeIdx ? 'text-blue-600' : 'text-stone-300'
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Row: Vertical 768-d Column Vectors (exact GPT-2 float32 weights!) */}
          <div className="flex items-stretch gap-2">
            {/* Dimension Index Labels */}
            <div className="w-20 shrink-0 flex flex-col justify-between py-2 font-mono text-[11px] text-stone-400 text-right pr-2">
              <span>dim 0</span>
              <span>dim 1</span>
              <span>dim 2</span>
              <span>dim 3</span>
              <span>dim 4</span>
              <span>dim 5</span>
              <span className="text-stone-300 py-0.5">⋮</span>
              <span>dim 766</span>
              <span>dim 767</span>
            </div>

            {example.tokens.map((tok, idx) => {
              const isSelected = idx === safeIdx
              return (
                <motion.div
                  key={`${example.id}-vec-${idx}`}
                  onClick={() => setSelectedIdx(idx)}
                  animate={isSelected ? { scale: 1.02 } : { scale: 1 }}
                  transition={{ duration: 0.15 }}
                  className={`flex-1 min-w-[74px] rounded-xl border-2 p-2 font-mono text-[11px] sm:text-xs text-center flex flex-col justify-between gap-1 cursor-pointer transition ${
                    isSelected
                      ? 'border-blue-600 bg-stone-900 text-stone-100 shadow-md'
                      : 'border-stone-200 bg-stone-50/80 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  {tok.head.map((val, vIdx) => (
                    <span
                      key={vIdx}
                      className={`rounded px-1 py-0.5 ${
                        isSelected
                          ? val >= 0
                            ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                            : 'bg-rose-500/20 text-rose-300 font-bold'
                          : val >= 0
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {formatNum(val)}
                    </span>
                  ))}

                  <span
                    className={`text-[10px] py-0.5 ${
                      isSelected ? 'text-stone-400' : 'text-stone-400'
                    }`}
                  >
                    ⋮ 略 760 維
                  </span>

                  {tok.tail.map((val, vIdx) => (
                    <span
                      key={`t-${vIdx}`}
                      className={`rounded px-1 py-0.5 ${
                        isSelected
                          ? val >= 0
                            ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                            : 'bg-rose-500/20 text-rose-300 font-bold'
                          : val >= 0
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {formatNum(val)}
                    </span>
                  ))}
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Bottom Selected Token Callout & Matrix Shape Summary */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
        <div className="md:col-span-7 rounded-xl bg-blue-50/70 border border-blue-200 p-3.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
          <div className="font-bold text-blue-900 mb-1">
            目前選中：「{activeToken.display}」（Token ID #{activeToken.id}）
          </div>
          <p>
            從 GPT-2 的 <code className="font-mono font-bold">wte.weight</code>（50,257 × 768）查表取出第{' '}
            <strong className="font-mono">{activeToken.id}</strong> 列，得到一欄長度 <strong>768</strong> 的真實浮點數向量。
            {activeToken.note && (
              <span className="block mt-1 text-blue-800 font-medium">
                👉 {activeToken.note}
              </span>
            )}
          </p>
        </div>

        <div className="md:col-span-5 rounded-xl bg-stone-900 text-stone-100 p-3.5 flex flex-col justify-center">
          <div className="text-[11px] font-mono text-stone-400 uppercase mb-1">
            送進模型核心的資料形狀
          </div>
          <div className="font-mono text-base sm:text-lg font-extrabold text-emerald-300">
            {example.tokens.length} × 768 矩陣
          </div>
          <div className="text-xs text-stone-400 mt-1">
            {example.tokens.length} 個 Token × 每個 768 維真實數字
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs sm:text-sm text-stone-600 bg-stone-50 rounded-lg px-3.5 py-2.5 border border-stone-200/80">
        💡 <strong>小觀察：</strong>
        {example.insight}
      </p>
    </InteractiveCard>
  )
}
