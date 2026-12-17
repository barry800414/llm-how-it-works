import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, AlertTriangle, BookOpen, Box } from 'lucide-react'
import { InteractiveCard } from '../../components/ui/InteractiveCard'

const MINI_DICT: { id: number; word: string }[] = [
  { id: 101, word: '台' },
  { id: 102, word: '灣' },
  { id: 103, word: '最' },
  { id: 104, word: '高' },
  { id: 105, word: '的' },
  { id: 106, word: '山' },
  { id: 107, word: '是' },
  { id: 108, word: '玉' },
  { id: 201, word: 'I' },
  { id: 202, word: 'love' },
  { id: 203, word: 'apple' },
  { id: 204, word: 'play' },
]

interface NaiveCase {
  id: string
  label: string
  inputPieces: string[]
  predictedId: number
  predictedWord: string
  hasUnknown: boolean
  note: string
}

const CASES: NaiveCase[] = [
  {
    id: 'zh-ok',
    label: '中文正常查表：「台灣最高的山是」',
    inputPieces: ['台', '灣', '最', '高', '的', '山', '是'],
    predictedId: 108,
    predictedWord: '玉',
    hasUnknown: false,
    note: '每個字都在辭典裡找得到對應的 ID，模型算出下一個 ID = 108 後，再反查辭典轉回「玉」！',
  },
  {
    id: 'en-ok',
    label: '英文單字查表：「I love apple」',
    inputPieces: ['I', 'love', 'apple'],
    predictedId: 204,
    predictedWord: 'play',
    hasUnknown: false,
    note: '英文用空格切出單字，每個單字查表換成一個 Token ID。',
  },
  {
    id: 'unk-fail',
    label: '遇到沒見過的字：「I love playing」',
    inputPieces: ['I', 'love', 'playing'],
    predictedId: 0,
    predictedWord: '<UNK>',
    hasUnknown: true,
    note: '辭典裡明明有「play」，但沒有收錄「playing」→ 只能被迫標記成 <UNK>（未知字），語意直接遺失！',
  },
]

export function NaiveTokenizerDemo() {
  const [caseId, setCaseId] = useState<string>(CASES[0].id)
  const current = CASES.find((c) => c.id === caseId) ?? CASES[0]

  const lookup = (word: string) => MINI_DICT.find((d) => d.word === word)
  const usedIds = new Set(
    current.inputPieces
      .map((w) => lookup(w)?.id)
      .filter((id): id is number => id !== undefined)
  )

  return (
    <InteractiveCard onReset={() => setCaseId(CASES[0].id)}>
      {/* Case Switcher */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-xs font-bold text-stone-500 mr-1">測試句子：</span>
        {CASES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCaseId(c.id)}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              c.id === caseId
                ? c.hasUnknown
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Main Layout: Pipeline + Mini Dictionary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 8 cols: Encoding -> Model -> Decoding */}
        <div className="lg:col-span-8 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5 space-y-4">
          {/* Step 1: Text -> Token IDs */}
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-2">
              ① 編碼（Encode）：查辭典把文字轉成 Token ID
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
                className="flex flex-wrap gap-2"
              >
                {current.inputPieces.map((piece, idx) => {
                  const found = lookup(piece)
                  return (
                    <div
                      key={`${piece}-${idx}`}
                      className={`rounded-xl border px-3 py-2 text-center min-w-[60px] ${
                        found
                          ? 'bg-white border-blue-200 shadow-2xs'
                          : 'bg-rose-50 border-rose-400 shadow-2xs'
                      }`}
                    >
                      <div className="font-bold text-sm sm:text-base text-stone-900">
                        {piece}
                      </div>
                      <div className="text-[11px] text-stone-400 my-0.5">↓</div>
                      {found ? (
                        <span className="inline-block font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                          {found.id}
                        </span>
                      ) : (
                        <span className="inline-block font-mono text-xs font-bold px-2 py-0.5 rounded bg-rose-600 text-white">
                          UNK ?
                        </span>
                      )}
                    </div>
                  )
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Step 2: Model Output ID -> Decode back to text */}
          <div className="pt-3 border-t border-dashed border-stone-300">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-2.5">
              ② 模型只處理數字，吐出下一個 Token ID 後再「反查辭典」變回文字
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs sm:text-sm font-bold">
                <Box className="w-4 h-4 text-blue-300" />
                模型運算（只看 ID 數字）
              </div>
              <ArrowRight className="w-5 h-5 text-stone-400" />
              {current.hasUnknown ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-xs sm:text-sm font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  輸入缺漏（&lt;UNK&gt;），難以準確理解原意！
                </div>
              ) : (
                <>
                  <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 font-mono text-xs sm:text-sm font-bold text-emerald-800">
                    輸出 ID：{current.predictedId}
                  </div>
                  <ArrowRight className="w-5 h-5 text-stone-400" />
                  <div className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-sm sm:text-base shadow-xs">
                    反查轉回：「{current.predictedWord}」
                  </div>
                </>
              )}
            </div>
          </div>

          <p
            className={`text-xs sm:text-sm rounded-lg px-3.5 py-2.5 border ${
              current.hasUnknown
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-white border-stone-200 text-stone-600'
            }`}
          >
            {current.note}
          </p>
        </div>

        {/* Right 4 cols: Mini Dictionary Lookup Table */}
        <div className="lg:col-span-4 rounded-xl border border-stone-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 mb-2.5">
            <BookOpen className="w-4 h-4 text-blue-600" />
            小型辭典對照表（Vocabulary）
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-xs">
            {MINI_DICT.map((entry) => {
              const isIn = usedIds.has(entry.id)
              const isOut = !current.hasUnknown && entry.id === current.predictedId
              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition ${
                    isOut
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                      : isIn
                        ? 'bg-blue-50 border-blue-400 text-blue-900 font-bold'
                        : 'bg-stone-50/70 border-stone-100 text-stone-500'
                  }`}
                >
                  <span>{entry.word}</span>
                  <span className="opacity-75">#{entry.id}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </InteractiveCard>
  )
}
