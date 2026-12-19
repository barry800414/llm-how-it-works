export interface SubSectionMeta {
  id: string
  label: string
  title: string
}

export interface ChapterMeta {
  id: string
  number: string
  shortTitle: string
  title: string
  subtitle: string
  status: 'ready' | 'upcoming'
  part: '基礎概念篇' | '模型核心篇' | '硬體與分散式篇'
  previewPoints: string[]
  subsections?: SubSectionMeta[]
}

export const COURSE_CHAPTERS: ChapterMeta[] = [
  {
    id: 'ch-1',
    number: '01',
    shortTitle: '什麼是機器學習？',
    title: '什麼是機器學習？',
    subtitle: '從生活例子認識「從資料學規律」、監督 vs 非監督、分類問題，以及 Training 與 Inference 的差別。',
    status: 'ready',
    part: '基礎概念篇',
    previewPoints: [
      '從資料找 Pattern vs 傳統寫死規則',
      '監督式學習 vs 非監督式學習',
      'Binary / Multi-class / Multi-label 分類',
      '2D 視覺化實戰：Training 找參數 vs Inference 做預測',
    ],
    subsections: [
      { id: 'ch-1-pattern', label: '1.a', title: '從資料學到 Pattern' },
      { id: 'ch-1-learning', label: '1.b', title: '監督式 vs 非監督式' },
      { id: 'ch-1-classification', label: '1.c', title: '三種常見分類問題' },
      { id: 'ch-1-train-infer', label: '1.d', title: 'Training vs Inference' },
    ],
  },
  {
    id: 'ch-2',
    number: '02',
    shortTitle: '大語言模型就是文字接龍',
    title: '大語言模型被說是「文字接龍」，是什麼意思？',
    subtitle: '把 LLM 想像成一個魔術黑盒子：每次只預測下一個最有可能的字，本質上就是一場超大型的 Multi-class Classification。',
    status: 'ready',
    part: '基礎概念篇',
    previewPoints: [
      '自回歸生成迴圈動畫：把預測出來的字接回輸入再跑一次',
      '直到出現停止符號（EOS）才結束',
      '連結第 1 章：每次接龍都是一次上萬類別的 Multi-class 分類',
    ],
    subsections: [
      { id: 'ch-2-loop', label: '2.a', title: '魔術黑盒子與文字接龍' },
      { id: 'ch-2-multiclass', label: '2.b', title: '超大型 Multi-class 分類' },
    ],
  },
  {
    id: 'ch-3',
    number: '03',
    shortTitle: 'Tokenization 與 Embedding',
    title: '文字做了什麼樣的轉換，才被餵進大語言模型？',
    subtitle: '掀開黑盒子的第一層：從查字典、BPE 切詞演算法，到把每個 Token 變成充滿語意座標的向量空間。',
    status: 'ready',
    part: '模型核心篇',
    previewPoints: [
      '直覺查表法的限制與 BPE 演算法步驟動畫',
      'Embedding 向量空間視覺化：語意距離與「國王 − 男人 + 女人 ≈ 女王」',
      'Embedding 查詢矩陣（Lookup Table）具體實現',
    ],
    subsections: [
      { id: 'ch-3-overview', label: '3.a', title: '文字 → 數字 → 向量' },
      { id: 'ch-3-tokenization', label: '3.b', title: 'Tokenization 與 BPE' },
      { id: 'ch-3-embedding', label: '3.c', title: 'Embedding 語意向量' },
      { id: 'ch-3-gpt2-real', label: '3.d', title: 'GPT-2 真實數值直擊' },
    ],
  },
  {
    id: 'ch-4',
    number: '04',
    shortTitle: '自注意力機制 Self-Attention',
    title: '自注意力機制，以及它跟矩陣乘法的關係',
    subtitle: '先玩一場沒有記憶的文字接龍，再親眼見證 Attention Is All You Need 如何用 Q、K、V 矩陣乘法讓句子連貫起來。',
    status: 'ready',
    part: '模型核心篇',
    previewPoints: [
      '互動文字接龍遊戲：體驗缺乏上下文連貫性的問題',
      '直覺版 Attention（內積 + Softmax 加權）到正式版 Q, K, V',
      '拆解 Self-Attention 如何完全化約為矩陣乘法',
    ],
    subsections: [
      { id: 'ch-4-game', label: '4.a', title: '先玩一場文字接龍' },
      { id: 'ch-4-paper', label: '4.b', title: 'Attention Is All You Need' },
      { id: 'ch-4-intuition', label: '4.c', title: '自注意力的直覺' },
      { id: 'ch-4-simplified', label: '4.d', title: '簡化版 Attention + Softmax' },
      { id: 'ch-4-qkv', label: '4.e', title: '正式版：Q、K、V 分工' },
      { id: 'ch-4-matmul', label: '4.f', title: 'Self-Attention 就是矩陣乘法' },
    ],
  },
  {
    id: 'ch-5',
    number: '05',
    shortTitle: 'GPT-2 完整架構解析',
    title: '整個大語言模型的架構包含了哪些元件？',
    subtitle: '以經典的 GPT-2 為藍圖，一步步追蹤一個句子的完整奇幻旅程，並預覽模型有多「重」。',
    status: 'upcoming',
    part: '模型核心篇',
    previewPoints: [
      'Token + Positional Embedding → Transformer Block → Output Layer',
      '互動拆解 Layer Norm、Self-Attention、FFN 與 Residual Connection',
      '模型參數量與記憶體需求互動計算器（銜接硬體篇）',
    ],
  },
  {
    id: 'ch-6',
    number: '06',
    shortTitle: 'Google TPU 硬體架構',
    title: 'Google 張量處理單元（TPU）擅長什麼？',
    subtitle: '比較 CPU、GPU 與 TPU 算矩陣乘法的天壤之別，並深入探索 TensorCore、MXU、HBM、VMEM 與環狀 ICI 拓樸。',
    status: 'upcoming',
    part: '硬體與分散式篇',
    previewPoints: [
      'CPU vs GPU vs TPU 矩陣乘法速度對決視覺化',
      'MXU 脈動陣列（Systolic Array）與記憶體階層（HBM / VMEM）速度對比',
      'TPU Pod 環狀 ICI、DCN 與 PCIe 傳輸頻寬差異',
    ],
  },
  {
    id: 'ch-7',
    number: '07',
    shortTitle: '分散式矩陣乘法與通訊原語',
    title: '一顆 TPU 塞不下怎麼辦？分散式矩陣運算',
    subtitle: '透過互動資料流動畫，直覺掌握切分矩陣時的四大集體通訊：All-Gather、Reduce-Scatter、All-Reduce 與 All-to-All。',
    status: 'upcoming',
    part: '硬體與分散式篇',
    previewPoints: [
      'Contracting Dimension 沒切 vs 被切的差別',
      '一步步動畫演示 All-Gather、All-Reduce（Reduce-Scatter + All-Gather）',
      'All-to-All 資料交換視覺化',
    ],
  },
  {
    id: 'ch-8',
    number: '08',
    shortTitle: 'LLM 分散式平行策略',
    title: '大型語言模型的四大分散式運算策略',
    subtitle: '把前面所有知識串成最終拼圖：視覺化比較 DP、FSDP、CP 與 TP 的切法、通訊成本與適用場景。',
    status: 'upcoming',
    part: '硬體與分散式篇',
    previewPoints: [
      'Data Parallelism (DP) 與 Fully Sharded Data Parallelism (FSDP)',
      'Context Parallelism (CP) 與 Tensor Parallelism (TP)',
      '各策略記憶體、通訊量與使用時機互動對照表',
    ],
  },
]
