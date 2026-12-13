import Link from "next/link";
import { ArrowLeft, Sparkles, Smartphone, Shield, HeartHandshake } from "lucide-react";

export const metadata = {
  title: "關於我們與新手教學",
  description:
    "3 步驟學會使用台灣人揪團組隊交友萬用搜尋器（Taiwan+1），免費找實體活動或線上組隊夥伴，並安裝到手機桌面！",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#faf6f0] pb-16">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-stone-200 px-4 py-3 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d-sm p-2 rounded-xl bg-white text-stone-700"
          aria-label="返回首頁"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-base font-black text-stone-800">關於 Taiwan+1 與新手教學</h1>
      </header>

      <div className="p-5 space-y-6 text-sm text-stone-700 leading-relaxed">
        {/* Mission */}
        <section className="p-5 rounded-3xl bg-gradient-to-r from-orange-400 via-rose-300 to-violet-400 text-stone-950 border-2 border-stone-900 space-y-2 shadow-sm">
          <div className="inline-flex items-center gap-1.5 text-xs font-black bg-white/70 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> 我們的使命
          </div>
          <h2 className="text-lg font-black leading-snug">
            沒有人應該一個人，一起終結孤單！
          </h2>
          <p className="text-xs text-stone-900 font-bold leading-relaxed">
            台灣人揪團組隊交友萬用搜尋器（Taiwan+1）希望能讓全台灣人 24 小時 365 天，任何空出的時間都可以隨時隨地找到志同道合的夥伴——不論是慢跑、打羽球、圖書館讀書、吃拉麵、看電影、爬山，還是在家線上打遊戲、一起看直播！
          </p>
        </section>

        {/* 3 Steps */}
        <section className="space-y-3">
          <h2 className="text-base font-black text-stone-800 flex items-center gap-1.5">
            <HeartHandshake className="w-5 h-5 text-orange-500" />
            3 步驟輕鬆開始 +1
          </h2>
          <div className="space-y-2.5 text-xs">
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
              <div className="font-black text-stone-800">1️⃣ 使用 Google 或 LINE 一鍵登入</div>
              <p className="text-stone-600 mt-0.5">
                登入後即可解鎖完整活動時間、地點與內容，也能隨時切換「匿名模式」或自訂暱稱。
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
              <div className="font-black text-stone-800">2️⃣ 橘色找實體・紫色找線上，或叫精靈幫你選</div>
              <p className="text-stone-600 mt-0.5">
                直接點台灣互動地圖、抓「離我最近」，或依活動類別與時長（含一日／多日旅遊）快速篩選。
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
              <div className="font-black text-stone-800">3️⃣ 按下「+1」進入團內專屬聊天室</div>
              <p className="text-stone-600 mt-0.5">
                不用急著交換私人 LINE！先在 App 裡輕鬆當點頭之交聊聊，合得來還可以追蹤對方的個人專頁。
              </p>
            </div>
          </div>
        </section>

        {/* Install PWA */}
        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800 flex items-center gap-1.5">
            <Smartphone className="w-5 h-5 text-orange-500" />
            如何安裝到手機桌面（免逛商店）
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-xs text-stone-600">
            <li>
              <strong>iPhone（Safari）</strong>：點擊瀏覽器下方「分享」圖示 → 選擇「加入主畫面」→ 點「新增」。
            </li>
            <li>
              <strong>Android（Chrome）</strong>：點擊上方橘色「安裝」提示，或點右上角選單 →「安裝應用程式」。
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <section className="space-y-2.5">
          <h2 className="text-base font-black text-stone-800 flex items-center gap-1.5">
            <Shield className="w-5 h-5 text-violet-600" />
            常見問題 FAQ
          </h2>
          <div className="space-y-2 text-xs">
            <div className="p-3.5 rounded-2xl bg-white border border-stone-200">
              <div className="font-black text-stone-800">Q：真的永久免費使用嗎？</div>
              <p className="text-stone-600 mt-1">
                是的！發團、+1 報名、團內聊天室與追蹤功能全部免費，平台僅靠少量不干擾操作的贊助廣告維持伺服器運作。
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-stone-200">
              <div className="font-black text-stone-800">Q：沒登入的人會看到我的地點或個資嗎？</div>
              <p className="text-stone-600 mt-1">
                不會！未登入訪客在後端就完全無法取得發文者、時間、詳細地點與活動內容，只看得到貼文標題與分類。
              </p>
            </div>
          </div>
        </section>

        {/* Legal Links */}
        <div className="pt-2 flex items-center justify-center gap-4 text-xs font-bold text-stone-500">
          <Link href="/privacy" className="hover:text-orange-600 underline">
            隱私權政策
          </Link>
          <span>·</span>
          <Link href="/terms" className="hover:text-orange-600 underline">
            服務條款與安全守則
          </Link>
        </div>
      </div>
    </main>
  );
}
