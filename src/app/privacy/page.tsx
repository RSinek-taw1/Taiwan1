import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/petConstants";

export const metadata = {
  title: `隱私權政策 | ${BRAND.name}`,
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#faf6f0] pb-16">
      <header className="sticky top-0 z-30 bg-[#faf6f0]/95 backdrop-blur-md border-b-2 border-stone-200 px-4 py-3 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d-sm p-2 rounded-xl bg-white text-stone-700"
          aria-label="返回首頁"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-base font-black text-stone-900">隱私權政策</h1>
      </header>

      <article className="p-5 space-y-5 text-sm text-stone-700 leading-relaxed">
        <div className="p-4 rounded-3xl bg-orange-50 border-2 border-orange-300 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
          <div className="text-xs text-stone-700">
            <div className="font-black text-stone-900">{BRAND.name} 重視每一位飼主與毛孩的隱私</div>
            <p className="mt-1">
              最後更新日期：2026 年 12 月。本政策說明「{BRAND.name}」如何蒐集、保護與使用您的資料。
            </p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-900">1. 我們蒐集的資料</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>
              <strong>第三方登入資訊</strong>：當您使用 Google 或 LINE 登入時，我們僅取得基本識別碼、顯示名稱、頭像與電子郵件（若有授權），不會取得您的密碼或好友名單。
            </li>
            <li>
              <strong>毛孩與互助資料</strong>：您主動建立的毛孩檔案、每日一照成長日記、互助照顧或緊急 SOS 請求、動物醫院與飼料心得、彩虹橋紀念內容，以及申請「認證良人」時提供之審核說明與證明照片。
            </li>
            <li>
              <strong>手機定位（選擇性）</strong>：僅在您主動點擊「離我最近」時，於當次查詢用來計算距離，我們不會在背景持續追蹤您的位置。
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-900">2. 認證良人資料保護</h2>
          <p className="text-xs">
            您申請「🏅 認證良人」所上傳之佐證照片與聯絡資訊，僅供站長（管理員）審核資格使用，絕不對外公開展示。建議您在發佈到府互助貼文時，僅填寫「縣市＋行政區＋約略地標」，詳細門牌與門禁請於確認對象後再私下聯繫。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-900">3. Cookie 與網站維運</h2>
          <p className="text-xs">
            本網站使用必要之 Session Cookie 維持登入狀態。為維持平台長期免費營運，未來若啟用 Google AdSense 等廣告服務，第三方可能依您的瀏覽紀錄提供合適內容；您可隨時於{" "}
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
          <h2 className="text-base font-black text-stone-900">4. 您的資料權利與刪除請求</h2>
          <p className="text-xs">
            您可隨時透過「站長馬吉專頁」之私信表單聯繫站方，申請修改或完整刪除您的帳號與相關紀錄。
          </p>
        </section>
      </article>
    </main>
  );
}
