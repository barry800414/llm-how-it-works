import { ArrowRight, CheckCircle2, Lock, Compass } from 'lucide-react'
import { ChapterSection, SubSection } from '../../components/ui/ChapterSection'
import { Callout } from '../../components/ui/Callout'
import { CollapsibleDetail } from '../../components/ui/CollapsibleDetail'
import { NaiveTokenizerDemo } from './NaiveTokenizerDemo'
import { BpeDemo } from './BpeDemo'
import { EmbeddingDemo } from './EmbeddingDemo'
import { VectorSimilarityDemo } from './VectorSimilarityDemo'
import { Gpt2RealExampleDemo } from './Gpt2RealExampleDemo'

export function Chapter3() {
  return (
    <ChapterSection
      id="ch-3"
      number="03"
      part="模型核心篇"
      title="文字做了什麼樣的轉換，才被餵進大語言模型？"
      subtitle="正式打開魔術黑盒子的第一層！電腦看不懂中文字或英文單字，只看得懂數字——因此文字必須先經過 Tokenization（切分編號）與 Embedding（轉成語意向量）。"
    >
      {/* 3.a */}
      <SubSection id="ch-3-overview" label="3.a" title="打開黑盒子的第一步：文字 → 數字 → 向量">
        <p>
          上一章我們把大語言模型當成一個「文字進、文字出」的魔術黑盒子。現在我們要一層一層揭開它裡面的秘密！
          電腦的晶片只會做數學運算，無法直接處理「玉」或「apple」這些文字，所以所有文字進到模型前，都必須先通過兩個轉換關卡：
        </p>

        {/* Clean visual overview pipeline */}
        <div className="rounded-2xl bg-white border border-stone-200 p-5 shadow-2xs">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-center">
            <div className="flex-1 w-full rounded-xl bg-stone-50 border border-stone-200 p-3.5">
              <div className="text-xs font-mono text-stone-400 mb-1">原始文字</div>
              <div className="font-extrabold text-stone-900 text-base">「台灣最高的山」</div>
            </div>
            <ArrowRight className="w-5 h-5 text-stone-400 shrink-0 rotate-90 md:rotate-0" />
            <div className="flex-1 w-full rounded-xl bg-blue-50 border border-blue-200 p-3.5">
              <div className="text-xs font-mono font-bold text-blue-600 mb-1">1. Tokenization</div>
              <div className="flex justify-center gap-1 font-mono font-bold text-blue-900 text-xs">
                <span className="px-1.5 py-0.5 rounded bg-white border border-blue-200">101</span>
                <span className="px-1.5 py-0.5 rounded bg-white border border-blue-200">102</span>
                <span className="px-1.5 py-0.5 rounded bg-white border border-blue-200">103</span>
                <span className="px-1 py-0.5 text-blue-400">⋯</span>
              </div>
              <div className="text-[11px] text-blue-700/80 mt-1">切分並查辭典得 N 個 ID</div>
            </div>
            <ArrowRight className="w-5 h-5 text-stone-400 shrink-0 rotate-90 md:rotate-0" />
            <div className="flex-1 w-full rounded-xl bg-violet-50 border border-violet-200 p-3.5">
              <div className="text-xs font-mono font-bold text-violet-600 mb-1.5">2. Embedding</div>
              <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] font-bold text-violet-900">
                {[
                  { id: '101', vals: ['0.8', '-0.3', '0.5', '⋮'] },
                  { id: '102', vals: ['0.2', '0.7', '-0.1', '⋮'] },
                  { id: '103', vals: ['-0.4', '0.6', '0.9', '⋮'] },
                ].map((col) => (
                  <div
                    key={col.id}
                    className="flex flex-col items-center px-1.5 py-1 rounded-md bg-white border border-violet-200/90 leading-tight"
                  >
                    <span className="text-[9px] text-blue-600 border-b border-violet-100 pb-0.5 mb-0.5">
                      #{col.id}
                    </span>
                    {col.vals.map((v, i) => (
                      <span key={i}>{v}</span>
                    ))}
                  </div>
                ))}
                <span className="text-violet-400">⋯</span>
              </div>
              <div className="text-[11px] text-violet-700/80 mt-1.5">每個 Token 各轉成 1 欄向量</div>
            </div>
            <ArrowRight className="w-5 h-5 text-stone-400 shrink-0 rotate-90 md:rotate-0" />
            <div className="flex-1 w-full rounded-xl bg-stone-900 text-white p-3.5">
              <div className="text-xs font-mono text-stone-400 mb-1">模型核心</div>
              <div className="font-bold text-sm">Self-Attention 運算</div>
              <div className="text-[11px] text-stone-400 mt-0.5">（第 4 章揭曉！）</div>
            </div>
          </div>
        </div>
      </SubSection>

      {/* 3.b */}
      <SubSection id="ch-3-tokenization" label="3.b" title="Tokenization：從直覺查表到 BPE 演算法">
        <p>
          把文字轉成數字最直覺的想法是什麼？就是<strong>做一本辭典</strong>：中文一個字一個編號、英文一個單字一個編號。
          文字進來就查表換成 <strong>Token ID</strong>，模型算完吐出下一個 Token ID 後，再反查辭典轉回文字。
        </p>

        <NaiveTokenizerDemo />

        <p>
          但是「整字／整詞查表」有兩個很大的缺點：第一，只要遇到辭典裡沒收錄的新詞、拼字變化（例如明明有 <code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded">play</code> 卻沒收錄 <code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded">playing</code>）就會變成未知字 <code className="font-mono text-sm bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded">&lt;UNK&gt;</code>；第二，若想把全世界所有變化型都收進來，辭典會膨脹到數百萬字。
        </p>
        <p>
          因此實務上（如 GPT 系列模型）普遍採用 <strong>BPE（Byte Pair Encoding）演算法</strong>：
          它從最基本的基礎單位出發，<strong>不斷統計「最常相鄰出現的組合」並合併成新的子詞（Subword）放進辭典，直到辭典大小達到工程師事先設定的目標數量（例如 GPT-2 是 50,257、Llama 3 是 128,256）就停止</strong>。
          這樣既能把常見詞根壓成一個 Token，又能靠基礎單位拼出任何沒見過的新字！
        </p>

        <BpeDemo />

        <CollapsibleDetail title="進階補充：實務上 BPE 用什麼當「基礎辭典」？（UTF-8 與 Byte-level BPE）">
          <p>
            上面的範例為了好懂，先以英文字母 <code className="font-mono text-xs bg-stone-100 px-1.5 py-0.5 rounded">a–z</code> 當基礎辭典。
            但如果遇到全世界各種語言（幾萬個中文字、日文、韓文、標點甚至 Emoji），單純把「所有單一字元」放進基礎辭典還是太龐大了。
          </p>
          <p>
            因此現代大語言模型（像 GPT-2、GPT-4、Llama）實務上採用的是 <strong>Byte-level BPE</strong>：
            先把任何文字轉成電腦底層的 <strong>UTF-8 位元組（Bytes）</strong>，直接把 <strong>256 個基礎 Byte（<code className="font-mono text-xs">0x00</code>～<code className="font-mono text-xs">0xFF</code>）</strong> 當作保底的基礎辭典！
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>永遠不會出現 <code className="font-mono text-xs">&lt;UNK&gt;</code></strong>：無論多冷僻的漢字、火星文或最新 Emoji，一定能拆成這 256 個基礎 Byte 之一來表示。
            </li>
            <li>
              <strong>目標辭典大小怎麼決定？</strong>工程師會權衡「模型大小」與「多語系壓縮率」：小模型辭典不能太大（否則查表佔掉太多參數）；多語言大模型則會把辭典開到 128K～256K，讓常見中文字詞也能享有「1 個詞 = 1 個 Token」的高效率，且常對齊成 64 或 128 的倍數以利 GPU / TPU 硬體運算。
            </li>
          </ul>
        </CollapsibleDetail>
      </SubSection>

      {/* 3.c */}
      <SubSection id="ch-3-embedding" label="3.c" title="Embedding：把 Token ID 變成有語意的向量">
        <p>
          拿到 Token ID 之後，為什麼不能直接把這個數字送進模型算呢？
          想想看：在辭典裡，<strong>「貓」可能是 #12、「汽車」可能是 #13、「狗」可能是 #45</strong>。
          如果直接拿編號來算，電腦會誤以為「12 和 13 很接近（貓跟汽車很像）」，但編號其實只是隨機門牌，完全沒有表達字詞的意思！
        </p>
        <p>
          解決方法就是 <strong>Embedding（詞嵌入）</strong>：把每個 Token ID 換成一串由很多數字組成的<strong>向量（Vector）</strong>。
          它的物理意義就像把每個字放到一個多維度的「語意地圖」上——<strong>意思越接近的詞，座標距離就越近</strong>，甚至連「方向」都有意義（例如「男人 → 國王」的方向，和「女人 → 女王」幾乎平行）。
        </p>

        <EmbeddingDemo />

        <p>
          既然每個字都變成了空間中的一個向量，那大語言模型怎麼用數學判斷「兩個字的意思或關聯有多強」呢？最核心的工具就是<strong>內積（Dot Product）</strong>：
          把兩個向量的每個維度兩兩相乘再加總（<code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded">x₁×x₂ + y₁×y₂</code>）。
          <strong>兩個向量方向越一致，內積就越大；互相垂直無關就是 0；方向相反則是負數</strong>。下一章的自注意力機制就是靠內積來計算字與字之間的關聯分數！
        </p>

        <VectorSimilarityDemo />

        <Callout variant="intuition" title="整理三個關鍵問題">
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>為什麼是向量？</strong>單一編號無法表達豐富語意；多個維度才能同時記錄一個詞的各種特徵（生物性、情緒、詞性、關聯等）。</li>
            <li><strong>物理意義是什麼？</strong>每個詞變成高維語意空間中的一個座標點，語意相似的詞會自動聚在一起。</li>
            <li><strong>具體怎麼實現？</strong>就是一張巨大的「查詢矩陣（Lookup Table）」，依 Token ID 直接抽出對應的那一列，而表裡的數字都是在訓練過程中學出來的參數。</li>
          </ul>
        </Callout>
      </SubSection>

      {/* 3.d */}
      <SubSection id="ch-3-gpt2-real" label="3.d" title="真實世界直擊：GPT-2 實際的 Token ID 與向量數值">
        <p>
          上面為了好懂，我們先用二維座標來想像。那在<strong>真實的 GPT-2 模型</strong>裡，一句英文實際轉換出來的 Token ID 和向量長什麼樣子呢？
        </p>
        <p>
          下面顯示的數字<strong>全部都是直接從 OpenAI 開源的 GPT-2（124M）模型權重中取出的真實數值</strong>——每個 Token 都會變成一欄長度 <strong>768 維</strong>的浮點數向量，整句話最後就變成一個「Token 數 × 768」的數字矩陣，準備進入下一章的自注意力機制！
        </p>

        <Gpt2RealExampleDemo />
      </SubSection>

      {/* Chapter 3 Recap Diagram: Progress inside the Magic Black Box */}
      <div className="rounded-2xl border-2 border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-extrabold text-stone-900 text-base sm:text-lg">
            <Compass className="w-5 h-5 text-blue-600" />
            <span>階段回顧（Recap）：我們解開「文字接龍黑盒子」的哪裡了？</span>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            已完成 2 / 4 關卡
          </span>
        </div>

        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
          別忘了我們的大目標：正在一層一層揭開「很會玩文字接龍的魔術黑盒子」裡面到底是怎麼運作的。
          剛剛在第 3 章，我們已經把最前面「<strong>文字 → Token → 向量</strong>」的轉換看懂了；接下來第 4～5 章就要正式走進黑盒子最神秘的核心！
        </p>

        {/* Visual Black-Box Progress Pipeline */}
        <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50/70 p-4 sm:p-5">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400 mb-3 text-center">
            📦 文字接龍魔術黑盒子（內部透視圖）
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-2.5 text-center">
            {/* Input */}
            <div className="w-full md:flex-1 rounded-xl bg-white border border-stone-200 p-3">
              <div className="text-[11px] font-mono text-stone-400">INPUT</div>
              <div className="font-bold text-stone-800 text-sm mt-0.5">輸入文字</div>
            </div>

            <ArrowRight className="w-4 h-4 text-emerald-500 shrink-0 rotate-90 md:rotate-0" />

            {/* Unlocked 1: Tokenizer */}
            <div className="w-full md:flex-1 rounded-xl bg-emerald-50/80 border-2 border-emerald-400 p-3 shadow-2xs">
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                已揭曉 (3.b)
              </div>
              <div className="font-extrabold text-stone-900 text-sm mt-0.5">Tokenization</div>
              <div className="text-[11px] text-emerald-800/80 mt-0.5">文字 → Token ID</div>
            </div>

            <ArrowRight className="w-4 h-4 text-emerald-500 shrink-0 rotate-90 md:rotate-0" />

            {/* Unlocked 2: Embedding */}
            <div className="w-full md:flex-1 rounded-xl bg-emerald-50/80 border-2 border-emerald-400 p-3 shadow-2xs">
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                已揭曉 (3.c)
              </div>
              <div className="font-extrabold text-stone-900 text-sm mt-0.5">Embedding</div>
              <div className="text-[11px] text-emerald-800/80 mt-0.5">Token → 語意向量</div>
            </div>

            <ArrowRight className="w-4 h-4 text-blue-500 shrink-0 rotate-90 md:rotate-0" />

            {/* Next Up: Model Core */}
            <div className="w-full md:flex-[1.3] rounded-xl bg-stone-900 text-white border-2 border-blue-500 p-3 shadow-sm">
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                <Lock className="w-3.5 h-3.5" />
                接下來揭曉！
              </div>
              <div className="font-extrabold text-sm mt-0.5">模型核心運算</div>
              <div className="text-[11px] text-blue-200 mt-0.5">Ch 4 自注意力 · Ch 5 架構</div>
            </div>

            <ArrowRight className="w-4 h-4 text-stone-400 shrink-0 rotate-90 md:rotate-0" />

            {/* Output */}
            <div className="w-full md:flex-1 rounded-xl bg-white border border-stone-200 p-3">
              <div className="text-[11px] font-mono text-stone-400">OUTPUT</div>
              <div className="font-bold text-stone-800 text-sm mt-0.5">預測下一個字</div>
              <div className="text-[11px] text-stone-400 mt-0.5">反查辭典轉回文字</div>
            </div>
          </div>
        </div>
      </div>
    </ChapterSection>
  )
}
