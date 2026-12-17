import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  GraduationCap,
  Shapes,
  Sparkles,
  CheckCircle2,
  Tag,
  HelpCircle,
} from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { PetAvatar, MachineBrainNode, type PetKind } from './animalIcons'

type LearningMode = 'supervised' | 'unsupervised'

const SUPERVISED_TRAIN_DATA: { kind: PetKind; label: string; badgeClass: string }[] = [
  { kind: 'golden', label: '答案：狗', badgeClass: 'bg-amber-100 text-amber-800' },
  { kind: 'orange-cat', label: '答案：貓', badgeClass: 'bg-rose-100 text-rose-800' },
  { kind: 'shiba', label: '答案：狗', badgeClass: 'bg-amber-100 text-amber-800' },
  { kind: 'gray-cat', label: '答案：貓', badgeClass: 'bg-rose-100 text-rose-800' },
]

const SUPERVISED_TEST_DATA: { kind: PetKind; name: string; answer: string }[] = [
  { kind: 'corgi', name: '新照片：柯基', answer: '🐶 狗' },
  { kind: 'orange-cat', name: '新照片：橘貓', answer: '🐱 貓' },
  { kind: 'chihuahua', name: '新照片：吉娃娃', answer: '🐶 狗' },
]

const UNSUPERVISED_RAW: { kind: PetKind; id: string }[] = [
  { id: 'u1', kind: 'golden' },
  { id: 'u2', kind: 'orange-cat' },
  { id: 'u3', kind: 'bird' },
  { id: 'u4', kind: 'shiba' },
  { id: 'u5', kind: 'bird-blue' },
  { id: 'u6', kind: 'gray-cat' },
]

export function SupervisedVsUnsupervisedDemo() {
  const [mode, setMode] = useState<LearningMode>('supervised')
  const [phase, setPhase] = useState<'train' | 'infer'>('train')
  const [supTestIdx, setSupTestIdx] = useState(0)
  const [clustered, setClustered] = useState(false)

  const handleModeChange = (next: LearningMode) => {
    setMode(next)
    setPhase('train')
    setClustered(false)
  }

  const currentTest = SUPERVISED_TEST_DATA[supTestIdx]

  return (
    <InteractiveCard
      onReset={() => {
        setMode('supervised')
        setPhase('train')
        setSupTestIdx(0)
        setClustered(false)
      }}
    >
      {/* Top Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="inline-flex p-1 rounded-xl bg-stone-100 border border-stone-200">
          <button
            type="button"
            onClick={() => handleModeChange('supervised')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              mode === 'supervised'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            監督式學習（有正確答案）
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('unsupervised')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition cursor-pointer ${
              mode === 'unsupervised'
                ? 'bg-white text-violet-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Shapes className="w-4 h-4" />
            非監督式學習（沒有答案）
          </button>
        </div>

        {/* Phase switcher for Supervised */}
        {mode === 'supervised' ? (
          <div className="inline-flex p-1 rounded-xl bg-blue-50 border border-blue-200/80">
            <button
              type="button"
              onClick={() => setPhase('train')}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                phase === 'train'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-blue-700 hover:bg-blue-100/70'
              }`}
            >
              1. 訓練階段 (Training)
            </button>
            <button
              type="button"
              onClick={() => setPhase('infer')}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                phase === 'infer'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-blue-700 hover:bg-blue-100/70'
              }`}
            >
              2. 推論階段 (Inference)
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setClustered((c) => !c)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-violet-600 text-white hover:bg-violet-700 transition shadow-xs cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {clustered ? '重新打散照片' : '讓機器大腦自動分類'}
          </button>
        )}
      </div>

      {/* Main Left -> Brain -> Right Stage */}
      <AnimatePresence mode="wait">
        {mode === 'supervised' ? (
          <motion.div
            key={`sup-${phase}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-6"
          >
            {phase === 'train' ? (
              <>
                <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-100 text-blue-800">
                    訓練階段（Training）：給機器「照片＋標準答案」一起學
                  </span>
                  <button
                    type="button"
                    onClick={() => setPhase('infer')}
                    className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                  >
                    學好了！前往推論階段 →
                  </button>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-4">
                  {/* Left: Labeled Photos */}
                  <div className="w-full md:flex-5 rounded-xl bg-white border border-stone-200 p-3.5">
                    <div className="text-xs font-bold text-stone-500 mb-3 flex items-center justify-center gap-1">
                      <Tag className="w-3.5 h-3.5 text-blue-600" />
                      歷史資料（附帶正確答案）
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {SUPERVISED_TRAIN_DATA.map((item, i) => (
                        <div
                          key={i}
                          className="flex flex-col items-center p-2 rounded-xl bg-stone-50 border border-stone-100"
                        >
                          <PetAvatar kind={item.kind} size={86} />
                          <span
                            className={`mt-2 text-xs font-bold px-2.5 py-0.5 rounded-full ${item.badgeClass}`}
                          >
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <ArrowRight className="w-6 h-6 text-blue-500 shrink-0 rotate-90 md:rotate-0" />

                  {/* Center: Brain */}
                  <div className="w-full md:flex-3">
                    <MachineBrainNode
                      label="機器大腦"
                      sublabel="對照照片與標準答案，學會怎麼分辨貓與狗"
                      active
                      accent="blue"
                    />
                  </div>

                  <ArrowRight className="w-6 h-6 text-blue-500 shrink-0 rotate-90 md:rotate-0" />

                  {/* Right: Trained Model */}
                  <div className="w-full md:flex-3 rounded-xl bg-blue-50 border border-blue-200 p-4 text-center">
                    <CheckCircle2 className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="font-bold text-sm sm:text-base text-blue-900">
                      產出學好的模型
                    </div>
                    <p className="text-xs text-blue-700/80 mt-1">
                      準備好分辨沒看過的新照片！
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mb-4">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800">
                    推論階段（Inference）：給一張「沒答案」的新照片，請大腦說出正確答案
                  </span>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-4">
                  {/* Left: Pick unseen photo */}
                  <div className="w-full md:flex-5 space-y-2.5">
                    <div className="text-xs font-bold text-stone-500">
                      點選一張新照片（無標籤）：
                    </div>
                    {SUPERVISED_TEST_DATA.map((item, idx) => {
                      const active = idx === supTestIdx
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setSupTestIdx(idx)}
                          className={`w-full flex items-center gap-3.5 p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            active
                              ? 'bg-white border-emerald-500 ring-2 ring-emerald-500/20'
                              : 'bg-white/70 border-stone-200 hover:bg-white'
                          }`}
                        >
                          <PetAvatar kind={item.kind} size={68} />
                          <div>
                            <div className="font-bold text-sm sm:text-base text-stone-900">
                              {item.name}
                            </div>
                            <div className="text-xs text-stone-400 mt-0.5">❓ 沒有附答案</div>
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  <ArrowRight className="w-6 h-6 text-emerald-500 shrink-0 rotate-90 md:rotate-0" />

                  <div className="w-full md:flex-3">
                    <MachineBrainNode
                      label="學好的機器大腦"
                      sublabel="運用剛剛學到的貓狗規律做判斷"
                      active
                      accent="emerald"
                    />
                  </div>

                  <ArrowRight className="w-6 h-6 text-emerald-500 shrink-0 rotate-90 md:rotate-0" />

                  {/* Right: Output Answer */}
                  <div className="w-full md:flex-3 rounded-xl bg-white border-2 border-emerald-400 p-5 text-center shadow-xs">
                    <div className="text-xs font-bold text-stone-400 mb-2">
                      模型預測答案
                    </div>
                    <div className="text-3xl font-black text-emerald-700">
                      {currentTest.answer}
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="unsup"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-6"
          >
            <div className="mb-4">
              <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-violet-100 text-violet-800">
                不給任何答案標籤，只把照片全部交給機器大腦，要求它自己分門別類
              </span>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4">
              {/* Left: Unlabeled mixed photos */}
              <div className="w-full md:flex-5 rounded-xl bg-white border border-stone-200 p-3.5">
                <div className="text-xs font-bold text-stone-500 mb-3 flex items-center justify-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-stone-400" />
                  一堆混雜的照片（完全沒答案）
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {UNSUPERVISED_RAW.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col items-center p-1.5 rounded-xl bg-stone-50 border border-stone-100"
                    >
                      <PetAvatar kind={item.kind} size={72} />
                      <span className="mt-1.5 text-[11px] font-mono text-stone-400">
                        無標籤
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <ArrowRight className="w-6 h-6 text-violet-500 shrink-0 rotate-90 md:rotate-0" />

              {/* Center: Brain */}
              <div className="w-full md:flex-3">
                <MachineBrainNode
                  label="機器大腦"
                  sublabel={
                    clustered
                      ? '把外觀相似的照片自動歸成同一群！'
                      : '等待按「自動分類」觀察相似處'
                  }
                  active={clustered}
                  accent="violet"
                />
              </div>

              <ArrowRight className="w-6 h-6 text-violet-500 shrink-0 rotate-90 md:rotate-0" />

              {/* Right: Auto-clustered groups */}
              <div className="w-full md:flex-4 rounded-xl bg-white border border-stone-200 p-3.5">
                <div className="text-xs font-bold text-stone-500 mb-2.5 text-center">
                  自動分群輸出
                </div>
                {clustered ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-2.5"
                  >
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="text-xs font-bold text-amber-800 mb-1.5">
                        群組 1
                      </div>
                      <div className="flex justify-center gap-2.5">
                        <PetAvatar kind="golden" size={58} />
                        <PetAvatar kind="shiba" size={58} />
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200">
                      <div className="text-xs font-bold text-rose-800 mb-1.5">
                        群組 2
                      </div>
                      <div className="flex justify-center gap-2.5">
                        <PetAvatar kind="orange-cat" size={58} />
                        <PetAvatar kind="gray-cat" size={58} />
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="text-xs font-bold text-emerald-800 mb-1.5">
                        群組 3
                      </div>
                      <div className="flex justify-center gap-2.5">
                        <PetAvatar kind="bird" size={58} />
                        <PetAvatar kind="bird-blue" size={58} />
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="py-10 text-center text-xs text-stone-400">
                    按上方按鈕開始分群
                  </div>
                )}
              </div>
            </div>

            {clustered && (
              <p className="mt-4 text-xs sm:text-sm text-violet-900 bg-violet-50 rounded-lg px-3.5 py-2.5 border border-violet-200">
                💡 注意：機器其實<strong>不知道</strong>這些群組的名字叫「狗、貓、鳥」，但它自己發現了這三群長得彼此最像！
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keep Everyday Examples */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          className={`rounded-xl p-4 border transition ${
            mode === 'supervised'
              ? 'bg-blue-50/50 border-blue-200'
              : 'bg-stone-50/70 border-stone-200/80'
          }`}
        >
          <div className="text-xs font-bold text-blue-700 uppercase mb-2">
            監督式學習 · 常見生活例子
          </div>
          <ul className="text-sm text-stone-700 space-y-1.5">
            <li>• <strong>垃圾信偵測</strong>：信件內容 → 是 / 不是垃圾信</li>
            <li>• <strong>房價預測</strong>：坪數、地段 → 預估成交金額</li>
            <li>• <strong>醫療影像判讀</strong>：X 光片 → 有無異常病灶</li>
            <li>• <strong>語音轉文字</strong>：聲音波形 → 對應的文字內容</li>
          </ul>
        </div>
        <div
          className={`rounded-xl p-4 border transition ${
            mode === 'unsupervised'
              ? 'bg-violet-50/50 border-violet-200'
              : 'bg-stone-50/70 border-stone-200/80'
          }`}
        >
          <div className="text-xs font-bold text-violet-700 uppercase mb-2">
            非監督式學習 · 常見生活例子
          </div>
          <ul className="text-sm text-stone-700 space-y-1.5">
            <li>• <strong>顧客分群</strong>：電商把消費者自動分成不同消費族群</li>
            <li>• <strong>異常刷卡偵測</strong>：抓出與平常習慣格格不入的盜刷</li>
            <li>• <strong>新聞自動歸類</strong>：把上千篇新聞自動聚成幾個熱門主題</li>
            <li>• <strong>相簿自動整理</strong>：手機自動把同一個人的照片歸類在一起</li>
          </ul>
        </div>
      </div>
    </InteractiveCard>
  )
}
