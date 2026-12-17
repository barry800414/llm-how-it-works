import { ChapterSection, SubSection } from '../../components/ui/ChapterSection'
import { Callout } from '../../components/ui/Callout'
import { PatternVsRulesDemo } from './PatternVsRulesDemo'
import { SupervisedVsUnsupervisedDemo } from './SupervisedVsUnsupervisedDemo'
import { ClassificationTypesDemo } from './ClassificationTypesDemo'
import { TrainingVsInferenceDemo } from './TrainingVsInferenceDemo'

export function Chapter1() {
  return (
    <ChapterSection
      id="ch-1"
      number="01"
      part="基礎概念篇"
      title="什麼是機器學習？"
      subtitle="在揭開大語言模型的神秘面紗之前，我們先用幾個生活化的例子，建立所有現代 AI 共通的四個核心觀念：從資料找規律、學習方式、分類問題，以及 Training 與 Inference。"
    >
      {/* 1.a */}
      <SubSection id="ch-1-pattern" label="1.a" title="從資料裡面學到 Pattern（規律）">
        <p>
          <strong>機器學習（Machine Learning）</strong>用一句話來說，就是<strong>讓機器（電腦）從大量資料中自己找出背後的規律（Pattern），進而對沒看過的新資料做出預測</strong>。
        </p>
        <p>
          譬如說，我們給機器看很多張不同品種的狗照片，並告訴它「這些都是狗」。等它從大量照片中歸納出狗的共通特徵後，再給它一張全新的照片，它就能以很高的機率猜對這張照片是不是狗。
        </p>

        <PatternVsRulesDemo />

        <Callout variant="analogy" title="一句話記住機器學習">
          機器學習的核心就是「<strong>看大量資料 → 自己歸納出規律（Pattern）→ 對新資料做出預測</strong>」。
        </Callout>
      </SubSection>

      {/* 1.b */}
      <SubSection id="ch-1-learning" label="1.b" title="監督式學習 vs. 非監督式學習">
        <p>
          依據我們給機器的歷史資料「有沒有附帶正確答案」，機器學習最常見的兩大類是：
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700">
          <li>
            <strong>監督式學習（Supervised Learning）</strong>：給機器很多歷史資料<strong>以及每筆資料的正確答案</strong>（例如：照片＋「這是狗／這是貓」）。學起來後，給它一張新照片，它就能分辨出正確答案。
          </li>
          <li>
            <strong>非監督式學習（Unsupervised Learning）</strong>：給機器一堆照片，<strong>完全沒有任何答案</strong>，但要求它自己找出相似處並做好分類。
          </li>
        </ul>

        <SupervisedVsUnsupervisedDemo />
      </SubSection>

      {/* 1.c */}
      <SubSection id="ch-1-classification" label="1.c" title="三種常見的分類問題">
        <p>
          在監督式學習中，最常見的一類任務叫做<strong>分類（Classification）</strong>——也就是幫輸入資料「貼標籤」。
          依照答案的形式，可以分成三種大家每天都在生活中遇見的題型：<strong>是非題（Binary）</strong>、
          <strong>單選題（Multi-class）</strong>，以及<strong>複選題（Multi-label）</strong>。
        </p>

        <ClassificationTypesDemo />
      </SubSection>

      {/* 1.d */}
      <SubSection id="ch-1-train-infer" label="1.d" title="視覺化實戰：Training（訓練）與 Inference（推論）">
        <p>
          你一定常在新聞或科技文章裡看到 <strong>Training（訓練）</strong>、<strong>Parameters（參數）</strong> 與{' '}
          <strong>Inference（推論）</strong> 這三個詞。其實它們的概念一點都不難！
        </p>
        <p>
          想像我們用兩個變數——<strong>「每週讀書時數 (<code className="font-mono">x₁</code>)」</strong>與<strong>「課堂出席率 (<code className="font-mono">x₂</code>)」</strong>——來預測一位大學生這學期會不會歐趴。
          模型會計算一個分數{' '}
          <code className="font-mono text-sm bg-stone-100 px-2 py-0.5 rounded font-semibold">
            score = w₁ × x₁ + w₂ × x₂ + b
          </code>
          ，<strong>大於 0 就判定 Pass（歐趴），小於 0 就判定 Not Pass（被當）</strong>：
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-stone-700">
          <li>
            <strong>Training（訓練）</strong>：利用過去學長姐的歷史資料，不斷微調參數，讓這條線把「歐趴」和「被當」分得越準越好。
          </li>
          <li>
            <strong>Inference（推論）</strong>：把學好的參數鎖定起來，當一位<strong>新同學</strong>出現時，把他的讀書時數與出席率帶進去，立刻算出預測結果。
          </li>
        </ul>

        <TrainingVsInferenceDemo />

        <Callout variant="key" title="從 3 個參數到數千億個參數">
          剛剛這個 2D 歐趴預測器只有 <strong>3 個參數</strong>（<code className="font-mono">w₁, w₂, b</code>），你的瀏覽器不到一秒就能訓練完。
          而現代的大語言模型，本質上遵循完全相同的邏輯——只是把參數量從 3 個，放大到了 <strong>70 億（7B）甚至數千億個</strong>，也因此才會在後半部需要 Google TPU 與分散式運算來幫忙算！
        </Callout>
      </SubSection>
    </ChapterSection>
  )
}
