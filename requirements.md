
我想製作一份互動式的網頁，目的是教學大語言模型的重要觀念。這個網頁希望可以講解到只有有讀過大學，不論科系，都能夠理解。
內容包含：

1. 什麼是機器學習？
1.a. 從資料裡面學到 pattern，這麼舉個生活化好懂的例子
1.b. 監督式學習 (supervised learning) / 非監督式學習 (unsupervised learning) 是什麼，給一些例子
1.c. binary classification / multi-class classification / multi-label classification 的解釋與例子
1.d. 如果可以給一個視覺化的例子，兩個維度的變數決定一個 class ，我們就是想要找出裡面的參數。藉由過去的歷史資料去找出參數這個過程，我們俗稱 training ，用這個參數，對一組新的 input 做預測，我們俗稱 inference。

2. 大語言模型被說是文字接龍，是什麼意思?
2.a. 想像我們有個魔術黑盒子，把一串文字當 input，輸出下一個字，然後再把預測出來的字放到 input 後面，再跑一次，再預測下一個次。重複這樣的動作直到停止符號。是不是很像在玩文字接龍？
2.b. 這個黑盒子每次做的是，其實就是一次 multi-class classification，預測哪一個字最有可能出現。精確的說是 token ，等下會提到

3. 文字做了什麼樣的轉換 (包含 tokenization, embedding)，被餵進去大語言模型
3.a. 接下來要來揭開這個黑盒子裡面是怎麼運作的，我們先介紹 tokenization & embedding
3.b. 介紹 tokenization ，最直覺的方法：中文的一個字、英文一個單字。其實就是做一個辭典，查表，得到 token 的 id 。黑盒子的輸出也是 token id ，再轉回字。這個方法有些缺點，包含遇到沒遇過的字就不容易處理。實務上來說，通常會用 BPE 演算法，可以 high level 介紹他的概念，並給一個實際的例子
3.c. 接下來介紹 embedding ，把一個 token id ，轉成一個向量。為什麼是向量？ 物理意義是什麼？ 具體來說怎麼實現的？（這個部分我也還不是太熟悉，想跟你討論後決定）

4. 自注意力機制(大語言模型能力這麼強的主因之一)，以及它跟矩陣乘法的關係
4.a. 在介紹自注意力機制之前，先玩文字接龍，網頁上隨機幫我選一個詞。玩的過程中我會把接的字填進去。玩完後我們回顧文字接龍的紀錄，會發現不像是個有連貫性的句子。自注意力機制，就是一個可以大幅提升連貫性的方法
4.b. 這個方法源自於一篇論文叫 "attention is all you need" ，標題滿霸氣，也滿充滿寓意的。這個方法，是現在幾乎所有我們在用的大語言模型的基石。論文的引用高達 28 萬，不過，這並不是做到文字接龍的唯一方式，學界仍然努力發展其他可能性。有個賭盤的網頁叫 is attention all you need ，相當有趣
4.c. 先給一段文字，說明自注意力機制的 intuition ，例如一篇文章提到各種資訊，最後問到，某某人所在的地點在哪裏？ 很顯然的，中間有段文字可能不重要。當我們在關注一段文字的時候，這段文字和上文不同句子的相關性並不相同
4.d. 接著先用簡化版的 attention，每個 token 向量跟前面所有 token 向量做 consine similarity，得到 N-1 個分數，這些分數會被當成權重，把前面所有向量一句權重加起來。這個新算出來向量就是這個 token 的 
context 向量 （這邊我其實也覺得跳得有點偏快，在想是不是有些類神經網路的基礎可以先教？）
4.e. 接著說明正式版的 attention，提到 q,k,v 
4.f. 計算最經典的 self attention，其實就是矩陣運算，給個實際的例子

5. 整個大語言模型的架構，包含了哪些元件？
5.a. 可以以 GPT-2 為例，以我的理解包含了 tokenizer, embedding, self attention, feed forward, layer norm, residual connection, output layer (這邊我也不是很熟，可以一起討論後決定)

6. Google 張量處力單元 (TPU) 的硬體架構，它擅長什麼
6.a. 我們剛剛提到矩陣運算，如果我們用 CPU 運作，一個一個乘法、加法慢慢算，兩個多大的矩陣相乘要多久，給個例子。這邊可以補個知識是 CPU 的全名，通常擅長處理複雜的指令，但一次只能做少數幾件事，看有幾個核心
6.b. Nvidia 的 GPU ，可以想成很多小 worker 在做事，每個 worker 都做很簡單的事情（乘法、加法），數量夠大的情況下，在算矩陣乘法就有優勢。可以給個估算，同樣大小的矩陣乘法在某個硬體上可以算多快。不過我們今天重點不是在 GPU
6.c. 今天要介紹的是 Google 的 TPU（Tensor Processing Unit），Tensor 是張量，一維叫向量，二維叫矩陣，三維以上叫張量。簡單地說，他是很會做矩陣運算的晶片。給個例子，同樣矩陣可以算多快。
6.d. 接下來介紹 TPU 架構，包含 TensorCore, TensorCore, MXU, HBM, VMEM, ICI, DCN, PCIe ，其中比較重要的是提到不同種的記憶體單元，能夠儲存的空間大小不同，速度也不同。不同種傳輸方式的速度也不同。說明 TPU 的 ICI 拓樸（環狀結構）

7. 當矩陣乘法一個 TPU 塞不下的時候，要怎麼分散式處理才能有效率 (All Gather, All-Reduce, Reduce Scatter, All to All)
7.a. 先回顧矩陣乘法是怎麼做
7.b. 舉一個實際的例子是 TPU 沒辦法直接做整個矩陣的運算，必須要拆成多個小步驟來做
7.c. 先講最簡單的切矩陣方式，兩個矩陣的 contracting dimension （矩陣相乘時接觸、需同維度的 dimension）都沒有被 shard，計算時都不用交換資料，但最後算完整個矩陣的結果是散在各個晶片，要搜集起來可以用 All Gather 
7.d. 接下來講 其中一個被乘數矩陣的 contracting dimension 有被 shard 的時候的情境，應該也是 All Gather
7.e. 兩個相乘矩陣的 contracting dimension 都有被 shard 的時候，用 All Reduce (Reduce Scatter + All)
7.f. 最後介紹 All to All

8. 整個大語言模型的分散式運算策略 (Data parallelism, Fully Sharded Data Parallelism, Context Parallelism, Tensor Parallelism) 
8.a. 介紹 Data parallelism，使用情境、視覺化演示、優缺點
8.b. 介紹 Fully Sharded Data Parallelism，使用情境、視覺化演示、優缺點
8.c. 介紹 Context Parallelism，使用情境、視覺化演示、優缺點
8.d. 介紹 Tensor Parallelism，使用情境、視覺化演示、優缺點

參考資源：
1. https://jax-ml.github.io/scaling-book/ 的每一個 section 

我上述的內容可能不夠完整，請你也協助補充必要的資訊，讓聽者更好理解
我們可以一步一步製作內容，一步一步來回 fine tune 整個網頁