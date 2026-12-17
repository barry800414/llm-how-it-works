import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Sparkles, CheckCircle2, HelpCircle } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'
import { PetAvatar, MachineBrainNode, type PetKind } from './animalIcons'

const TRAINING_DOGS: { kind: PetKind; name: string }[] = [
  { kind: 'golden', name: '黃金獵犬' },
  { kind: 'shiba', name: '柴犬' },
  { kind: 'chihuahua', name: '吉娃娃' },
  { kind: 'corgi', name: '柯基' },
]

interface TestPhoto {
  id: string
  kind: PetKind
  name: string
  isDog: boolean
  dogProb: number
  explanation: string
}

const TEST_PHOTOS: TestPhoto[] = [
  {
    id: 'test-shiba',
    kind: 'shiba',
    name: '新照片 A（柴犬）',
    isDog: true,
    dogProb: 96,
    explanation: '這張新照片符合大腦從大量狗照片中學到的臉型、口鼻與神態規律！',
  },
  {
    id: 'test-corgi',
    kind: 'corgi',
    name: '新照片 B（柯基）',
    isDog: true,
    dogProb: 93,
    explanation: '雖然沒看過這張一模一樣的照片，但高機率認出牠是狗！',
  },
  {
    id: 'test-cat',
    kind: 'orange-cat',
    name: '新照片 C（橘貓）',
    isDog: false,
    dogProb: 5,
    explanation: '特徵與剛剛學過的「狗」規律差距很大 → 大腦判斷「這不是狗」！',
  },
]

export function PatternVsRulesDemo() {
  const [trained, setTrained] = useState(false)
  const [selectedTestId, setSelectedTestId] = useState<string>(TEST_PHOTOS[0].id)
  const testPhoto = TEST_PHOTOS.find((p) => p.id === selectedTestId) ?? TEST_PHOTOS[0]

  const handleReset = () => {
    setTrained(false)
    setSelectedTestId(TEST_PHOTOS[0].id)
  }

  return (
    <InteractiveCard onReset={handleReset}>
      {/* Step 1: Learning Phase */}
      <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5 mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-600 text-white">
              STEP 1
            </span>
            <h5 className="font-bold text-stone-900 text-sm sm:text-base">
              餵大量照片給機器，讓它自己歸納規律（Pattern）
            </h5>
          </div>
          <button
            type="button"
            onClick={() => setTrained(true)}
            disabled={trained}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
              trained
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs'
            }`}
          >
            {trained ? (
              <>
                <CheckCircle2 className="w-4 h-4" /> 已學習完畢！
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> 讓機器學習這些照片
              </>
            )}
          </button>
        </div>

        {/* Left -> Center -> Right Diagram */}
        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* Left: Many dog photos */}
          <div className="w-full md:flex-5 rounded-xl bg-white border border-stone-200 p-3.5">
            <div className="text-xs font-bold text-stone-500 mb-3 text-center">
              給機器的大量歷史照片
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TRAINING_DOGS.map((dog, idx) => (
                <motion.div
                  key={dog.name}
                  animate={trained ? { x: [0, 8, 0] } : {}}
                  transition={{ delay: idx * 0.08, duration: 0.45 }}
                  className="flex flex-col items-center p-2 rounded-xl bg-stone-50 border border-stone-100"
                >
                  <PetAvatar kind={dog.kind} size={88} />
                  <span className="mt-2 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    這是狗
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          <ArrowRight className="w-6 h-6 text-stone-400 shrink-0 rotate-90 md:rotate-0" />

          {/* Center: Machine Brain */}
          <div className="w-full md:flex-3">
            <MachineBrainNode
              label="機器大腦"
              sublabel={
                trained
                  ? '已從上千張圖抓出「狗」的共同規律！'
                  : '還沒看過資料（等待學習...）'
              }
              active={trained}
              accent="blue"
            />
          </div>

          <ArrowRight className="w-6 h-6 text-stone-400 shrink-0 rotate-90 md:rotate-0" />

          {/* Right: Learned Pattern */}
          <div className="w-full md:flex-3 rounded-xl border border-dashed border-stone-300 bg-white p-4 text-center">
            <div className="text-xs font-bold text-stone-500 mb-2.5">學到的規律</div>
            {trained ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-2"
              >
                {['犬鼻形狀', '眼神比例', '耳朵與臉型'].map((sig) => (
                  <div
                    key={sig}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200/70"
                  >
                    ✓ {sig}
                  </div>
                ))}
              </motion.div>
            ) : (
              <div className="text-xs text-stone-400 py-6">尚未學到規律</div>
            )}
          </div>
        </div>
      </div>

      {/* Step 2: Test Prediction Phase */}
      <div
        className={`rounded-xl border p-4 sm:p-5 transition ${
          trained
            ? 'border-emerald-200 bg-emerald-50/30'
            : 'border-stone-200 bg-stone-50/40 opacity-75'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                trained ? 'bg-emerald-600 text-white' : 'bg-stone-400 text-white'
              }`}
            >
              STEP 2
            </span>
            <h5 className="font-bold text-stone-900 text-sm sm:text-base">
              拿一張新照片考考它：這是不是狗？
            </h5>
          </div>
          {!trained && (
            <span className="text-xs text-amber-700 font-medium">
              👆 請先按上方「讓機器學習這些照片」
            </span>
          )}
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* Left: Pick a new photo */}
          <div className="w-full md:flex-5 space-y-2.5">
            <div className="text-xs font-bold text-stone-500">
              點選一張新照片（Input）：
            </div>
            {TEST_PHOTOS.map((photo) => {
              const active = photo.id === selectedTestId
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setSelectedTestId(photo.id)}
                  className={`w-full flex items-center gap-3.5 p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? 'bg-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-2xs'
                      : 'bg-white/70 border-stone-200 hover:bg-white'
                  }`}
                >
                  <PetAvatar kind={photo.kind} size={68} />
                  <div>
                    <div className="font-bold text-sm sm:text-base text-stone-900">
                      {photo.name}
                    </div>
                    <div className="text-xs text-stone-400 mt-0.5">未標註的新照片</div>
                  </div>
                </button>
              )
            })}
          </div>

          <ArrowRight className="w-6 h-6 text-stone-400 shrink-0 rotate-90 md:rotate-0" />

          <div className="w-full md:flex-3">
            <MachineBrainNode
              label="學好的機器大腦"
              sublabel={trained ? '比對學到的 Pattern...' : '還沒學過，只能亂猜'}
              active={trained}
              accent="emerald"
            />
          </div>

          <ArrowRight className="w-6 h-6 text-stone-400 shrink-0 rotate-90 md:rotate-0" />

          {/* Right: Prediction Output */}
          <div className="w-full md:flex-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${trained}-${testPhoto.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="rounded-xl bg-white border border-stone-200 p-4 text-center shadow-2xs"
              >
                <div className="text-xs font-bold text-stone-400 mb-2">
                  預測輸出
                </div>
                {trained ? (
                  <>
                    <div
                      className={`text-lg font-black ${
                        testPhoto.isDog ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {testPhoto.isDog ? '🐶 是狗！' : '❌ 不是狗'}
                    </div>
                    <div className="mt-2 font-mono text-xs font-bold text-stone-700 bg-stone-100 rounded-md py-1.5">
                      狗的機率 {testPhoto.dogProb}%
                    </div>
                  </>
                ) : (
                  <div className="py-3 text-stone-400 flex flex-col items-center gap-1">
                    <HelpCircle className="w-7 h-7" />
                    <span className="text-xs font-semibold">50% 亂猜中</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {trained && (
          <p className="mt-4 text-xs sm:text-sm text-stone-600 bg-white/80 rounded-lg px-3.5 py-2.5 border border-emerald-200/70">
            <strong>判讀說明：</strong>
            {testPhoto.explanation}
          </p>
        )}
      </div>
    </InteractiveCard>
  )
}
