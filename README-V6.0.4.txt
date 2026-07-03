HM-VILLA AI V6.0.4

這刀更新：
- index.js
- config.js
- logger.js

目的：
- index.js 縮小，只負責 LINE Webhook
- 所有訊息判斷交給 router.js
- 所有環境變數集中在 config.js
- 所有 log 集中在 logger.js

放到：
hm-villa-ai / v6-dev

覆蓋同名檔案後：
1. Commit
2. Push
3. 先不要合併 main
4. Render 若要測 v6-dev，確認 branch 指向 v6-dev

測試：
1. 打開 Render 服務網址根目錄
   期待看到：禾渼會館 渼寶小管家 V6.0.4 運作中 🌾

2. LINE 傳：8/20
   期待：查房況

3. LINE 傳：我要訂房 8/20
   期待：先查房況，可訂才回填寫格式

4. LINE 貼完整表格
   期待：建立訂單並回 HM 訂單號
