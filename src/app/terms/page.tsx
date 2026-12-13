import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";

export const metadata = {
  title: "服務條款與見面安全守則 | 台灣人揪團組隊交友萬用搜尋器 (Taiwan+1)",
};

export default function TermsPage() {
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
        <h1 className="text-base font-black text-stone-800">服務條款與見面安全守則</h1>
      </header>

      <article className="p-5 space-y-5 text-sm text-stone-700 leading-relaxed">
        <div className="p-4 rounded-3xl bg-orange-50 border-2 border-orange-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
          <div className="text-xs text-stone-700">
            <div className="font-black text-stone-800">安全第一！開心 +1、平安回家</div>
            <p className="mt-1">
              使用「台灣人揪團組隊交友萬用搜尋器（Taiwan+1）」即表示您同意遵守以下社群規範與免責條款。
            </p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">1. 實體見面安全守則</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>首次與新夥伴見面，請務必選擇<strong>明亮、人多的公共場所</strong>（運動中心、咖啡廳、捷運站出口、餐廳等）。</li>
            <li>建議先在 App 內建「團內專屬聊天室」溝通確認，見面後若覺得合得來再自行決定是否交換私人聯絡方式。</li>
            <li>活動費用（如場地費、餐費、球費）請事先於貼文或聊天室說明清楚，建議採現場 AA 制，切勿事前隨意匯款給陌生人。</li>
            <li>若發現可疑、騷擾或違法活動，請立即點擊貼文右上角「🚩 檢舉」按鈕通知我們。</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">2. 禁止行為</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>禁止發佈詐騙、直銷推銷、色情、賭博、非法交易或任何違反中華民國法律之揪團內容。</li>
            <li>禁止騷擾、人身攻擊、惡意放鳥或未經同意散布他人個人資料。</li>
            <li>違反規定者，平台保留不經通知即刪除貼文或停權帳號之權利。</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">3. 政治與宗教中立聲明</h2>
          <p className="text-xs">
            本平台對所有政治議題、集會活動及宗教信仰保持絕對中立，不代表任何政黨、候選人、政治立場或宗教團體。任何涉及政治或宗教之揪團貼文與言論，均屬發起人與參與者個人行為，與站方完全無關；用戶亦可隨時於首頁勾選「隱藏政治／宗教類活動」。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">4. 檢舉自動下架與配合司法調查</h2>
          <p className="text-xs">
            為維護社群安全，本平台設有違法關鍵字初篩，且單一貼文若累計達 3 位以上會員檢舉，系統將自動暫時下架該貼文。所有會員均透過第三方（Google / LINE）驗證登入；若有用戶利用本平台從事任何違法行為，站方將依法配合警察及司法機關調閱必要紀錄以釐清責任。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-800">5. 平台角色與完全免責聲明</h2>
          <p className="text-xs">
            Taiwan+1 僅為免費提供資訊交流之網路中立平台，並非任何活動之主辦單位、旅行社或仲介機構。一切活動內容、集合安排、費用分攤、線下／線上互動與衍生之任何民事或刑事法律責任，均與站方無關，請各用戶自負完全責任。
          </p>
        </section>
      </article>
    </main>
  );
}
