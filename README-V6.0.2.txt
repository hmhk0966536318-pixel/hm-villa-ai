HM-VILLA AI V6.0.2

這包只更新兩個檔案：
- router.js
- booking.js

請放到 GitHub：
hm-villa-ai / v6-dev

覆蓋同名檔案後：
1. Commit
2. Push
3. 先不要合併 main
4. 如果 Render 要測 v6-dev，確認 Render branch 指向 v6-dev

測試 LINE：
1. 我要訂房 8/20
   期待：先查房況。可訂才回填寫格式，滿房不建單。

2. 貼完整表格：
   入住日期：8/20
   入住人數：2大2小
   包棟或單間：包棟
   房型需求：包棟
   聯絡電話：0912345678
   訂房姓名：王先生

   期待：建立訂單，回 HM 訂單號，Google Sheet 有新增，待收訂立即鎖房。

3. 謝謝 / OK / 嗯嗯
   期待：不回覆，不叫 OpenAI。

4. 8/20
   期待：單純查房況。
