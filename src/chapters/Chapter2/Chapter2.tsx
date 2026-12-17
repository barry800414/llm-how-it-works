import { ChapterSection, SubSection } from '../../components/ui/ChapterSection'
import { Callout } from '../../components/ui/Callout'
import { AutoregressiveLoopDemo } from './AutoregressiveLoopDemo'
import { NextTokenClassificationDemo } from './NextTokenClassificationDemo'

export function Chapter2() {
  return (
    <ChapterSection
      id="ch-2"
      number="02"
      part="基礎概念篇"
      title="大語言模型被說是「文字接龍」，是什麼意思？"
      subtitle="不管 ChatGPT 或 Gemini 看起來多會寫詩、寫程式、回答歷史問題，它最底層做的動作其實意外地單純——就是不斷重複「預測下一個字」。"
    >
      {/* 2.a */}
      <SubSection id="ch-2-loop" label="2.a" title="魔術黑盒子與文字接龍迴圈">
        <p>
          先別管裡面複雜的數學，我們把整個大語言模型想像成一個<strong>魔術黑盒子</strong>：
        </p>
        <p>
          每次我們把一串文字當作 <strong>Input</strong> 丟進黑盒子裡，它就只做一件事——<strong>輸出「下一個字」</strong>。
          接著，我們把剛預測出來的那個字<strong>貼到原本 Input 的尾巴</strong>，再整個丟進黑盒子跑一次，預測再下一個字。
          就這樣一輪一輪重複下去，直到模型吐出一個特殊的<strong>停止符號（End of Sequence）</strong>才停下來。
        </p>
        <p>
          是不是就跟小時候玩的「文字接龍」一模一樣？這也是為什麼你平常跟 AI 聊天時，文字總是一個字、一個字往外冒出來！
        </p>

        <AutoregressiveLoopDemo />
      </SubSection>

      {/* 2.b */}
      <SubSection id="ch-2-multiclass" label="2.b" title="每次接龍，其實就是一次超大型 Multi-class Classification">
        <p>
          還記得上一章學過的 <strong>Multi-class Classification（多元分類／單選題）</strong>嗎？
          辨識手寫數字是在 10 個選項（0～9）裡選一個；而大語言模型的黑盒子每次接龍，
          做的其實就是一場<strong>選項高達數萬個的 Multi-class Classification</strong>——幫辭典裡每一個候選字詞打分數，預測哪一個最有可能接在後面！
        </p>

        <NextTokenClassificationDemo />

        <Callout variant="key" title="更精確地說，模型預測的單位是「Token」">
          為了讓大家有直覺，我們這一章先稱它為「下一個字」。但實際上大語言模型處理與預測的基本單位叫做{' '}
          <strong>Token</strong>（有時候是一個中文字、一個常見詞彙，或是一個英文單字的片段）。
          在下一章，我們就要正式打開這個魔術黑盒子，先看看文字是怎麼被轉換成 Token 和數字的！
        </Callout>
      </SubSection>
    </ChapterSection>
  )
}
