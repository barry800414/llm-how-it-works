import { ExternalLink, Award, Scale } from 'lucide-react'
import { ChapterSection, SubSection } from '../../components/ui/ChapterSection'
import { Callout } from '../../components/ui/Callout'
import { WordChainGameDemo } from './WordChainGameDemo'
import { AttentionIntuitionDemo } from './AttentionIntuitionDemo'
import { SimplifiedAttentionDemo } from './SimplifiedAttentionDemo'
import { ContextVectorMeaningDemo, SoftmaxExplainerDemo } from './ContextAndSoftmaxCards'
import { QkvAttentionDemo } from './QkvAttentionDemo'
import { AttentionMatmulDemo } from './AttentionMatmulDemo'

export function Chapter4() {
  return (
    <ChapterSection
      id="ch-4"
      number="04"
      part="模型核心篇"
      title="自注意力機制，以及它跟矩陣乘法的關係"
      subtitle="為什麼大語言模型能寫出前後呼應、邏輯連貫的長文章？核心功臣正是「自注意力機制（Self-Attention）」——而當我們把它拆解開來，竟然幾乎全都是矩陣乘法！"
    >
      {/* 4.a */}
      <SubSection id="ch-4-game" label="4.a" title="先來玩一場文字接龍，感受「不連貫」的問題">
        <p>
          在講解自注意力機制之前，我們先來玩個大家都玩過的「文字接龍」！
          按下方按鈕隨機抽一個起始詞，接著輪流填入下一個接龍詞，玩完 4～5 輪後再一起按「回顧接龍紀錄」：
        </p>

        <WordChainGameDemo />
      </SubSection>

      {/* 4.b */}
      <SubSection id="ch-4-paper" label="4.b" title="改變 AI 時代的論文：Attention Is All You Need">
        <p>
          讓大語言模型徹底突破連貫性瓶頸的核心架構 <strong>Transformer</strong>，源自 Google 研究團隊在 2017 年發表的一篇傳奇論文——
          <strong>《Attention Is All You Need》</strong>。標題既霸氣又充滿寓意：不需要過去繁瑣的循環神經網路，光靠「注意力機制」就夠了！
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white border border-stone-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-blue-700 font-bold text-xs uppercase tracking-wider">
              <Award className="w-4 h-4" />
              現代大語言模型的共同基石
            </div>
            <div className="text-lg sm:text-xl font-black text-stone-900">
              Attention Is All You Need (2017)
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-mono text-xs sm:text-sm font-bold">
              學術引用數高達 280,000+ 次
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              今天你用過的 GPT、Gemini、Claude、Llama 等幾乎所有主流大語言模型，底層核心全都是建立在這篇論文提出的 Self-Attention 之上。
            </p>
            <a
              href="https://arxiv.org/abs/1706.03762"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:underline"
            >
              閱讀原始論文（arXiv:1706.03762）
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-2xl bg-violet-50/60 border border-violet-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-violet-700 font-bold text-xs uppercase tracking-wider">
              <Scale className="w-4 h-4" />
              但它真的是唯一解嗎？學界的有趣賭盤！
            </div>
            <div className="text-lg sm:text-xl font-black text-stone-900">
              Is Attention All You Need?
            </div>
            <p className="text-sm text-stone-700 leading-relaxed">
              Self-Attention 並不是做到文字接龍的唯一方法，學界仍積極探索其他架構（例如 State Space Models / Mamba 等）。
              兩位知名 AI 學者 Jonathan Frankle 與 Sasha Rush 甚至公開打賭：<strong>到 2027 年 1 月 1 日，Transformer 是否仍是主流任務的霸主？</strong>
            </p>
            <a
              href="https://www.isattentionallyouneed.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-violet-700 hover:underline"
            >
              前往賭盤追蹤網站（isattentionallyouneed.com）
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </SubSection>

      {/* 4.c */}
      <SubSection id="ch-4-intuition" label="4.c" title="自注意力機制的直覺：不同上文的重要性不同">
        <p>
          先看一段生活化的短文：故事裡同時提到「小明、台北、排骨便當、冰美式、動漫、高雄」。
          當最後問「他現在在哪個城市？」時，我們的大腦會瞬間知道<strong>中間吃便當、看動漫那段不重要</strong>，該把注意力全集中在「抵達<strong>高雄</strong>」上！
        </p>

        <AttentionIntuitionDemo />
      </SubSection>

      {/* 4.d */}
      <SubSection id="ch-4-simplified" label="4.d" title="簡化版 Attention ＋ Softmax：把上文融進新向量">
        <p>
          怎麼把剛剛「把注意力分給相關詞彙」的直覺寫成數學？我們用一個四字英文短句「<strong>The cat ate fish</strong>」，先以第 3 個字 <strong>"ate"</strong> 為例，一組一組 Pair 慢慢算給你看（算完之後下一輪再換第 4 個字 <strong>"fish"</strong> 做一樣的事！）：
        </p>
        <ol className="list-decimal pl-6 space-y-1.5 text-stone-700">
          <li>
            先把這 4 個字轉成 Token ID，再轉成 4 欄直向量（<code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded">v_A ～ v_D</code>）。
          </li>
          <li>
            算第 3 個字 "ate"（Token C）跟前面每個 Token（<strong>包含自己，但不看未來的 "fish"</strong>）的相關性，一組一組做<strong>內積</strong>。
          </li>
          <li>
            把這些內積分數丟進 <strong>Softmax</strong>，轉成加總為 <strong>100%</strong> 的權重。
          </li>
          <li>
            最後把這些 Token 向量依照權重<strong>加權相加</strong>，就得到融合上下文的全新 <strong>Context 向量</strong>！
          </li>
        </ol>

        <SimplifiedAttentionDemo />

        {/* 4.d.1 Context Vector Physical Meaning */}
        <div id="ch-4-d-1" className="scroll-mt-24 pt-4 space-y-4">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-xs sm:text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md shrink-0">
              4.d.1
            </span>
            <h4 className="text-lg sm:text-xl font-bold text-stone-900">
              Context Vector（上下文向量）的物理意義是什麼？
            </h4>
          </div>
          <p>
            剛從第 3 章查表出來的 <strong>Embedding 向量</strong>是「死板的字典意思」——不管出現在哪一句話裡，同一個字（例如 <code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded">apple</code>）永遠對應同一個固定座標。
            而經過自注意力加權相加後得到的 <strong>Context Vector</strong>，則是把這個詞在空間裡「推向它當下語境真正代表的意思」：
          </p>
          <ContextVectorMeaningDemo />
        </div>

        {/* 4.d.2 What is Softmax? */}
        <div id="ch-4-d-2" className="scroll-mt-24 pt-4 space-y-4">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-xs sm:text-sm font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md shrink-0">
              4.d.2
            </span>
            <h4 className="text-lg sm:text-xl font-bold text-stone-900">
              Softmax 是什麼？
            </h4>
          </div>
          <p>
            剛剛算完內積得到的分數可能有正有負（例如 <code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded">-0.13, +0.76, +1.06</code>），沒辦法直接拿來當百分比權重。
            <strong>Softmax</strong> 是一個超常用的數學轉換器，只做兩件事：<strong>① 先對每個分數取指數（<code className="font-mono text-sm">eˢ</code>）讓所有數字都變成正數、並拉開高低差距</strong>；<strong>② 再除以總和，讓所有結果加起來剛好等於 100%</strong>。
          </p>
          <p className="text-sm sm:text-base text-stone-600">
            （順帶一提：第 2 章大語言模型最後把 50,000 個候選字的分數轉成「加總 100% 的機率排行榜」，用的也是這同一個 Softmax！）
          </p>
          <SoftmaxExplainerDemo />
        </div>
      </SubSection>

      {/* 4.e */}
      <SubSection id="ch-4-qkv" label="4.e" title="正式版 Self-Attention：為什麼需要 Q、K、V？">
        <p>
          剛剛的簡化版雖然直覺，卻有個大缺點：<strong>每個字只用同一個向量</strong>，既要「發問（找別人）」、又要「被別人搜尋」、還要「提供自己的內容」。
          但「在哪」跟「高雄」本身的詞義並不相近，硬拿原始向量做內積很難精準配對！
        </p>
        <p>
          因此正式版的 Self-Attention 讓每個 Token 透過三組可訓練的權重矩陣（<code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded">W_Q, W_K, W_V</code>），把自己轉換成三個分工明確的角色：<strong>Query (Q)、Key (K)、Value (V)</strong>。
        </p>

        <QkvAttentionDemo />
      </SubSection>

      {/* 4.f */}
      <SubSection id="ch-4-matmul" label="4.f" title="經典 Self-Attention，其實全都是矩陣乘法！">
        <p>
          當一句話有 <code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded">N</code> 個 Token（例如 GPT-2 一段話可達 1,024 個 Token），如果用迴圈一個字一個字算內積會慢到天荒地老。
          神奇的是：只要把所有 Token 的向量排成一張表格（矩陣），整個 Self-Attention 流程——從產生 Q/K/V、算兩兩內積分數，到最後加權平均——<strong>全部都可以寫成幾次乾淨的矩陣乘法（Matrix Multiplication）</strong>！
        </p>

        <AttentionMatmulDemo />

        <Callout variant="key" title="銜接後半部（TPU 與分散式運算）的關鍵伏筆！">
          你剛剛親眼看到：大語言模型最核心、最神奇的 Self-Attention，展開之後竟然幾乎<strong>全部都是矩陣乘法</strong>！
          正因為現代 AI 動輒要算幾千 × 幾千維度的超大型矩陣乘法，第 6 章我們才會介紹 Google 專門為了「狂算矩陣乘法」而設計的 <strong>TPU 晶片</strong>！
        </Callout>
      </SubSection>
    </ChapterSection>
  )
}
