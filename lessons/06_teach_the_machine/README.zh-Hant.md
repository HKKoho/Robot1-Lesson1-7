# 第 6 課 · 教導機器

**重點：** AI 是用**例子**訓練出來的，不是用規則寫出來的。數據變成模型。

## 1. 訓練（在手提電腦上，約 20 分鐘）
1. 打開 **https://teachablemachine.withgoogle.com** → Get started → Image Project → Standard image model。
2. 每個手勢一個類別，名稱要完全一樣：`forward`（前進）、`stop`（停）、`left`（左）、`right`（右）、`nothing`（沒有手勢）。
   `nothing` 很重要：拍空背景和走過的人，否則模型永遠要選一個手勢。
3. 每個類別拍 **100 張以上**，在機械人行走的課室拍，用**不同同學、不同手、不同距離**。
4. 按 **Train model**，然後在預覽中測試。

## 2. 匯出（由老師負責）
Export Model → TensorFlow Lite → Floating point → Download。把兩個檔案放到機械人：
`models/gestures/model_unquant.tflite` 和 `models/gestures/labels.txt`

## 3. 在機械人上測試（摩打不會動）
`robotlab lesson 6`，看看信心度。然後試試「騙」你的模型：換另一個同學的手、調暗燈光、站遠一點。

## 4. 為模型打分
`robotlab lesson 6 --score` 會以隨機次序要求 20 個手勢，數出每個手勢答對、答錯和不肯定的次數。
1. 先**預測**分數，再找一位**有**在訓練相片中的同學測試。
2. 再找一位**沒有**在相片中的同學測試。分數大跌，代表模型只認得那個人，不是認得手勢。
3. 找出最弱的手勢，加入更多相片（不同的人），重新訓練，再比較分數。

結果存入 `my_runs/lesson06_scores.csv`。加上 `--sim` 會由假的模型作答，分數是虛構的，只用來示範。

## 討論
- 哪兩個手勢最容易混淆？為甚麼？
- 如果只用一位同學的手來訓練，對其他人公平嗎？
- 多加例子，還是多寫程式，哪個更有用？

私隱：Teachable Machine 在瀏覽器內訓練。機械人上的相機畫面只在記憶體中判斷，不會儲存。
