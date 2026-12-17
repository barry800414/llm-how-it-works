import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Check, CircleDot, Circle } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { MachineBrainNode, PetAvatar } from './animalIcons'

function HandwrittenSevenGraphic() {
  return (
    <div className="inline-flex items-center justify-center w-20 h-20 rounded-xl bg-stone-900 border-2 border-stone-700 shadow-inner mx-auto">
      <svg viewBox="0 0 80 80" className="w-16 h-16">
        {/* Slight paper/pixel grid */}
        <path
          d="M0 20H80 M0 40H80 M0 60H80 M20 0V80 M40 0V80 M60 0V80"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
        {/* Organic handwritten '7' stroke with subtle top tick & slight slant */}
        <path
          d="M19 25 C 21 19, 25 18, 56 17 C 52 29, 43 47, 36 65"
          fill="none"
          stroke="#f8fafc"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Subtle handwritten crossbar */}
        <path
          d="M34 41 C 41 40, 47 40, 53 39"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

type ClassType = 'binary' | 'multiclass' | 'multilabel'

interface SampleOutput {
  label: string
  selected: boolean
}

interface ClassificationExample {
  id: string
  title: string
  emoji: string
  description: string
  outputs: SampleOutput[]
}

const DATA: Record<
  ClassType,
  {
    name: string
    zhName: string
    examAnalogy: string
    brainRole: string
    ruleSummary: string
    examples: ClassificationExample[]
  }
> = {
  binary: {
    name: 'Binary Classification',
    zhName: '二元分類',
    examAnalogy: '是非題（2 選 1）',
    brainRole: '二元分類大腦（回答是或否）',
    ruleSummary: '只有兩個互斥的選項，模型會從中二選一（是非題）。',
    examples: [
      {
        id: 'bin-1',
        title: '這封信是垃圾信嗎？',
        emoji: '📧',
        description: '「限時優惠！點我立即領取高額返現...」',
        outputs: [
          { label: '垃圾信 (Spam)', selected: true },
          { label: '正常信 (Not Spam)', selected: false },
        ],
      },
      {
        id: 'bin-2',
        title: '這則餐廳評論是好評嗎？',
        emoji: '🍜',
        description: '「拉麵湯頭超濃郁、叉燒入口即化，下次一定再訪！」',
        outputs: [
          { label: '正面評價', selected: true },
          { label: '負面評價', selected: false },
        ],
      },
      {
        id: 'bin-3',
        title: '這筆刷卡是盜刷嗎？',
        emoji: '💳',
        description: '凌晨 3:14 在海外陌生網站連續刷卡 4 次',
        outputs: [
          { label: '疑似盜刷', selected: true },
          { label: '正常消費', selected: false },
        ],
      },
    ],
  },
  multiclass: {
    name: 'Multi-class Classification',
    zhName: '多元分類',
    examAnalogy: '單選題（N 選 1）',
    brainRole: '多元分類大腦（多選一）',
    ruleSummary: '有 3 個以上互斥的類別，模型只能選出最符合的「一個」答案（單選題）。',
    examples: [
      {
        id: 'mc-1',
        title: '這張照片是什麼動物？',
        emoji: '🐕',
        description: '一張在公園草地上奔跑的柴犬特寫照片',
        outputs: [
          { label: '狗', selected: true },
          { label: '狐狸', selected: false },
          { label: '貓', selected: false },
          { label: '兔子', selected: false },
        ],
      },
      {
        id: 'mc-2',
        title: '這張圖是哪個手寫數字？',
        emoji: '7️⃣',
        description: '一張字跡有點潦草、中間帶一橫的手寫數字「7」',
        outputs: [
          { label: '數字 7', selected: true },
          { label: '數字 1', selected: false },
          { label: '數字 2', selected: false },
          { label: '數字 9', selected: false },
        ],
      },
    ],
  },
  multilabel: {
    name: 'Multi-label Classification',
    zhName: '多標籤分類',
    examAnalogy: '複選題（可同時選多個）',
    brainRole: '多標籤大腦（可同時勾選多個）',
    ruleSummary: '每個標籤各自獨立判斷「符合或不符合」，因此同一筆輸入可以同時貼上多個標籤（複選題）。',
    examples: [
      {
        id: 'ml-1',
        title: '《星際效應》屬於哪些類型？',
        emoji: '🚀',
        description: '太空探險、黑洞物理與父女跨越時空的親情故事',
        outputs: [
          { label: '科幻', selected: true },
          { label: '劇情 / 溫馨', selected: true },
          { label: '冒險', selected: true },
          { label: '喜劇', selected: false },
          { label: '恐怖', selected: false },
        ],
      },
      {
        id: 'ml-2',
        title: '《功夫熊貓》屬於哪些類型？',
        emoji: '🐼',
        description: '熱愛功夫的胖熊貓意外成為神龍大俠的搞笑冒險',
        outputs: [
          { label: '動畫', selected: true },
          { label: '喜劇', selected: true },
          { label: '動作 / 武打', selected: true },
          { label: '科幻', selected: false },
          { label: '恐怖', selected: false },
        ],
      },
      {
        id: 'ml-3',
        title: '旅遊文章該貼哪些 Hashtag？',
        emoji: '🗾',
        description: '「京都秋日賞楓攻略：必吃抹茶甜點與清水寺散步地圖」',
        outputs: [
          { label: '#日本旅遊', selected: true },
          { label: '#美食甜點', selected: true },
          { label: '#秋季賞楓', selected: true },
          { label: '#科技開箱', selected: false },
        ],
      },
    ],
  },
}

export function ClassificationTypesDemo() {
  const [activeTab, setActiveTab] = useState<ClassType>('binary')
  const [exampleIdx, setExampleIdx] = useState(0)

  const currentType = DATA[activeTab]
  const example = currentType.examples[exampleIdx] ?? currentType.examples[0]

  const handleTabChange = (t: ClassType) => {
    setActiveTab(t)
    setExampleIdx(0)
  }

  return (
    <InteractiveCard
      onReset={() => {
        setActiveTab('binary')
        setExampleIdx(0)
      }}
    >
      {/* Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
        {(['binary', 'multiclass', 'multilabel'] as ClassType[]).map((key) => {
          const item = DATA[key]
          const active = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleTabChange(key)}
              className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                active
                  ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm sm:text-base">{item.zhName}</span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    active
                      ? 'bg-white/15 text-blue-200'
                      : 'bg-white text-stone-500 border border-stone-200'
                  }`}
                >
                  {item.examAnalogy}
                </span>
              </div>
              <div
                className={`text-xs font-mono mt-1 ${
                  active ? 'text-stone-300' : 'text-stone-400'
                }`}
              >
                {item.name}
              </div>
            </button>
          )
        })}
      </div>

      {/* Example Selector Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-xs font-bold text-stone-500 mr-1">切換範例：</span>
        {currentType.examples.map((ex, idx) => {
          const selected = idx === exampleIdx
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => setExampleIdx(idx)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                selected
                  ? 'bg-blue-50 border-blue-500 text-blue-800'
                  : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              <span>{ex.emoji}</span>
              <span>{ex.title}</span>
            </button>
          )
        })}
      </div>

      {/* Input -> Machine Brain -> Output Diagram */}
      <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* LEFT: Input */}
          <div className="lg:col-span-4 rounded-xl bg-white border border-stone-200 p-4 text-center shadow-2xs">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-2">
              INPUT（輸入）
            </div>
            <div className="mb-2.5 flex justify-center">
              {example.id === 'mc-2' ? (
                <HandwrittenSevenGraphic />
              ) : example.id === 'mc-1' ? (
                <PetAvatar kind="shiba" size={76} />
              ) : (
                <div className="text-4xl">{example.emoji}</div>
              )}
            </div>
            <div className="font-bold text-sm sm:text-base text-stone-900 leading-snug">
              {example.title}
            </div>
            <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">
              {example.description}
            </p>
          </div>

          <div className="lg:col-span-1 flex justify-center">
            <ArrowRight className="w-6 h-6 text-stone-400 rotate-90 lg:rotate-0" />
          </div>

          {/* CENTER: Machine Brain */}
          <div className="lg:col-span-3">
            <MachineBrainNode
              key={`${activeTab}-${example.id}`}
              label="機器大腦"
              sublabel={currentType.brainRole}
              active
              accent={activeTab === 'multilabel' ? 'violet' : 'blue'}
            />
          </div>

          <div className="lg:col-span-1 flex justify-center">
            <ArrowRight className="w-6 h-6 text-stone-400 rotate-90 lg:rotate-0" />
          </div>

          {/* RIGHT: Output (No Probabilities — Clean Selection Cards) */}
          <div className="lg:col-span-3 rounded-xl bg-white border border-stone-200 p-4 shadow-2xs">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-3">
              OUTPUT（分類結果）
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${example.id}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-2"
              >
                {example.outputs.map((out) => {
                  const isMultiLabel = activeTab === 'multilabel'
                  return (
                    <div
                      key={out.label}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-sm transition ${
                        out.selected
                          ? isMultiLabel
                            ? 'bg-violet-50 border-violet-400 text-violet-900 font-bold'
                            : 'bg-blue-50 border-blue-400 text-blue-900 font-bold'
                          : 'bg-stone-50/70 border-stone-200/70 text-stone-400'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isMultiLabel ? (
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                              out.selected
                                ? 'bg-violet-600 border-violet-600 text-white'
                                : 'bg-white border-stone-300 text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </span>
                        ) : out.selected ? (
                          <CircleDot className="w-4 h-4 text-blue-600 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-stone-300 shrink-0" />
                        )}
                        <span>{out.label}</span>
                      </div>
                    </div>
                  )
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <p className="mt-4 text-xs sm:text-sm text-stone-600 bg-white/80 rounded-lg px-3.5 py-2.5 border border-stone-200/70">
          <strong>核心規則：</strong> {currentType.ruleSummary}
        </p>
      </div>
    </InteractiveCard>
  )
}
