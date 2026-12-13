import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "隱私權政策 | 台灣人揪團組隊交友萬用搜尋器 (Taiwan+1)",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white pb-16">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-stone-200 px-4 py-3 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d-sm p-2 rounded-xl bg-white text-stone-700"
          aria-label="返回首頁"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-base font-black text-stone-800">隱私權政策</h1>
      </header>

      <article className="p-5 space-y-5 text-sm text-stone-700 leading-relaxed">
        <div className="p-4 rounded-3xl bg-orange-50 border-2 border-orange-200 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
          <div className="text-xs text-stone-700">
            <div className="font-black text-stone-800">Taiwan+1 重視每一位台灣夥伴的隱私</div>
            <p className="mt-1">
              最後更新日期：2026 年 12 月。本政策說明「台灣人揪團組隊交友萬用搜尋器（Taiwan+1）」如何蒐集、保護與使用您的資料。
            </p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">1. 我們蒐集的資料</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>
              <strong>第三方登入資訊</strong>：當您使用 Google 或 LINE 登入時，我們僅取得基本識別碼、顯示名稱、頭像與電子郵件（若有授權），不會取得您的密碼或好友名單。
            </li>
            <li>
              <strong>個人檔案與揪團資料</strong>：您主動填寫的自訂暱稱、匿名設定、自我介紹、常出沒縣市、發起的揪團內容、公開留言與團內聊天訊息。
            </li>
            <li>
              <strong>手機定位（選擇性）</strong>：僅在您主動點擊「離我最近」或「抓我目前定位」時，於當次查詢用來計算活動距離，我們不會在背景持續追蹤您的行蹤。
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">2. 訪客隱私隔離保護</h2>
          <p className="text-xs">
            為保護主揪與團員安全，未登入訪客僅能瀏覽揪團標題、活動類別與縣市／線上標籤；發文者身分、活動時間、集合地點、詳細內容與團內聊天室均在伺服器端嚴格限制，僅限登入會員（聊天室更僅限已 +1 同團成員）查看。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">3. Cookie 與廣告服務（Google AdSense）</h2>
          <p className="text-xs">
            本網站使用必要之 Session Cookie 維持登入狀態，並使用瀏覽器本地儲存（localStorage）記錄訪客按讚與收藏狀態。為支持平台永久免費營運，本網站可能透過 Google AdSense 顯示第三方廣告；Google 及其合作夥伴可能使用 Cookie 依據您過往造訪紀錄提供合適廣告。您可隨時前往{" "}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-600 font-bold underline"
            >
              Google 廣告設定
            </a>{" "}
            管理個人化廣告偏好。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">4. 您的資料權利與刪除請求</h2>
          <p className="text-xs">
            您可隨時於「個人專頁」開啟匿名模式、修改暱稱與自我介紹，或刪除您發起的揪團貼文。如需申請完整刪除帳號與所有歷史資料，請透過「關於我們」頁面之聯絡方式與我們聯繫。
          </p>
        </section>
      </article>
    </main>
  );
}
