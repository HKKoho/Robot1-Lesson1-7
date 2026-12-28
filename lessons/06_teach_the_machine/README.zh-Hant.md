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

## 討論
- 哪兩個手勢最容易混淆？為甚麼？
- 如果只用一位同學的手來訓練，對其他人公平嗎？
- 多加例子，還是多寫程式，哪個更有用？

私隱：Teachable Machine 在瀏覽器內訓練。機械人上的相機畫面只在記憶體中判斷，不會儲存。
