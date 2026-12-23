import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { BRAND } from "@/lib/petConstants";

export const metadata = {
  title: `服務條款與寵物互助安全守則 | ${BRAND.name}`,
};

export default function TermsPage() {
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
        <h1 className="text-base font-black text-stone-900">服務條款與互助安全守則</h1>
      </header>

      <article className="p-5 space-y-5 text-sm text-stone-700 leading-relaxed">
        <div className="p-4 rounded-3xl bg-orange-50 border-2 border-orange-300 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
          <div className="text-xs text-stone-700">
            <div className="font-black text-stone-900">安全第一！安心互助、守護每一位毛孩</div>
            <p className="mt-1">
              使用「{BRAND.name}」即表示您同意遵守以下社群規範、互助安全守則與免責聲明。
            </p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-900">1. 到府互助照顧安全守則</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>邀請同區飼主到府遛狗、餵食或陪看醫生前，建議優先選擇已通過審核之<strong>「🏅 認證良人」</strong>，並於事前透過視訊或公開場所短暫認識彼此與毛孩個性。</li>
            <li>建議家中開啟寵物監視器並事前告知協助者拍攝區域，保障雙方與毛孩權益。</li>
            <li>請事先清楚交代毛孩過敏原、用藥劑量、散步牽繩習慣及緊急配合之動物醫院資訊。</li>
            <li>若涉及實報實銷之醫療或耗材費用，請雙方事前約定清楚並保留收據，切勿輕信不明匯款要求。</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-900">2. 公益勸募與急難救助合規聲明</h2>
          <p className="text-xs">
            依中華民國《公益勸募條例》規定，本平台<strong>不經手、不代收任何私人募款</strong>。站內「急難救助討論區」僅供飼主公開交流、轉介合法立案動保公益協會或直接連結動物醫院官方帳戶；「狗狗公益周邊」採登記制並搭配合法合作公益團體進行義賣。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-900">3. 禁止行為</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>禁止發佈非法繁殖買賣、虐待動物、詐騙、未經許可之私人勸募帳號或任何違反中華民國法律之內容。</li>
            <li>禁止騷擾、人身攻擊或未經同意散布他人住址、門禁密碼等敏感個人資料。</li>
            <li>違反規定者，站方保留不經通知即下架貼文或停權帳號之權利。</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-black text-stone-900">4. 平台角色與完全免責聲明</h2>
          <p className="text-xs">
            {BRAND.name}（站長{BRAND.directorName}）僅為免費提供台灣寵物飼主資訊交流之網路中立平台，並非寵物旅館、仲介機構、獸醫診所或勸募主體。一切互助照顧約定、到府安全、醫療判斷、領養協議與衍生之民事或刑事法律責任，均與站方無關，請各用戶自負完全責任。
          </p>
        </section>
      </article>
    </main>
  );
}
