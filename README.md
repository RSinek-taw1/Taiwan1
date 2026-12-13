# 台灣人揪團組隊交友萬用搜尋器 | Taiwan+1

> **全台灣24小時365天隨時隨地找伴+1，支持永久免費使用**  
> 使命：讓全台灣人任何空出的時間，都可以找到志同道合的夥伴，沒有人應該一個人，一起終結孤單！

## 核心特色
- **手機優先可安裝 PWA**：支援 Android 一鍵安裝與 iOS 加入主畫面。
- **限定 Google / LINE 帳號登入**：未登入訪客在後端 API 即嚴格隔離，僅回傳「貼文標題、縣市/線上標籤、活動分類」，無法看到發文者、時間、詳細地點與活動內容。
- **App 內建團內專屬聊天室**：按下 `+1` 加入組隊即可在 App 內與團員聊天，不需急著交換私人 LINE，維持輕鬆無壓力的互動。
- **匿名 / 自訂暱稱個人專頁與追蹤**：每位使用者可自由切換匿名模式或自訂顯示名稱、編輯自我介紹，並追蹤志同道合的夥伴。

## 本地啟動方式
```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

## 正式上線（免費方案：Vercel + Supabase）
1. 在 `.env`（或 Vercel 環境變數）填入：
   - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`（於 Google Cloud Console 免費申請）
   - `AUTH_LINE_ID` / `AUTH_LINE_SECRET`（於 LINE Developers Console 免費申請）
   - `NEXT_PUBLIC_ENABLE_DEMO_AUTH="false"`（關閉本地體驗模式）
   - `AUTH_SECRET`（隨機長字串）
   - `DATABASE_URL`（Supabase PostgreSQL 連線字串，並將 `prisma/schema.prisma` 的 `provider` 改為 `postgresql`）
2. 推送至 GitHub 後連結 Vercel，即可自動部署並啟用 HTTPS 與 PWA 安裝功能！
