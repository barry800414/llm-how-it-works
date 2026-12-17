import { ArrowDown, Cpu, Layers, BrainCircuit } from 'lucide-react'

export function HeroSection() {
  return (
    <section id="top" className="pt-10 pb-14 sm:pt-14 sm:pb-20 border-b border-stone-200/80">
      <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-stone-900 leading-[1.15]">
        一步一步看懂
        <span className="text-blue-600">大語言模型運作原理</span>
      </h1>

      <p className="mt-6 text-lg sm:text-xl text-stone-600 leading-relaxed max-w-3xl">
        不需要先修深奧的微積分或計算機結構。透過一系列可以親手點擊、拖動與播放動畫的互動實驗，
        帶你一步步拆解現代大語言模型（LLM）如何從資料學規律、如何透過自注意力機制理解上下文，
        以及背後成百上千顆 Google TPU 如何分工合作算出龐大的矩陣乘法。
      </p>

      {/* Three-part journey cards */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div className="text-xs font-mono font-bold text-blue-600 mb-1">
            CH 01 – 02 · 基礎概念篇
          </div>
          <div className="font-bold text-stone-900 mb-1">
            機器學習與文字接龍
          </div>
          <p className="text-sm text-stone-500 leading-relaxed">
            從資料找規律、分類問題、Training vs Inference，理解為何 LLM 本質上是超大型文字接龍。
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs">
          <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-3">
            <Layers className="w-5 h-5" />
          </div>
          <div className="text-xs font-mono font-bold text-violet-600 mb-1">
            CH 03 – 05 · 模型核心篇
          </div>
          <div className="font-bold text-stone-900 mb-1">
            Token、向量與自注意力
          </div>
          <p className="text-sm text-stone-500 leading-relaxed">
            揭開黑盒子：BPE 切詞、Embedding 向量、Self-Attention 矩陣乘法與完整 GPT-2 元件。
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <Cpu className="w-5 h-5" />
          </div>
          <div className="text-xs font-mono font-bold text-amber-600 mb-1">
            CH 06 – 08 · 硬體與分散式篇
          </div>
          <div className="font-bold text-stone-900 mb-1">
            TPU 與分散式平行策略
          </div>
          <p className="text-sm text-stone-500 leading-relaxed">
            從 TPU 記憶體階層到 All-Gather / All-Reduce 動畫，最終掌握 DP、FSDP、CP 與 TP。
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href="#ch-1"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-stone-900 text-white font-semibold text-sm sm:text-base hover:bg-stone-800 transition shadow-sm"
        >
          開始第 1 章：什麼是機器學習？
          <ArrowDown className="w-4 h-4" />
        </a>
        <span className="text-xs sm:text-sm text-stone-500">
          提示：右上角可隨時切換「簡報模式」方便投螢幕講解
        </span>
      </div>
    </section>
  )
}
