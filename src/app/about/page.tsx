import Link from "next/link";
import { ArrowLeft, Sparkles, Smartphone, Shield, HeartHandshake } from "lucide-react";
import { BRAND } from "@/lib/petConstants";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = {
  title: `關於我們與新手教學 | ${BRAND.name}`,
  description:
    "3 步驟學會使用台灣寵物終身陪伴總站：行政區認證良人互助照顧、300m 街道雷達、毛孩每日日記、時空回憶照相館與彩虹橋陪伴。",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#F4F1EA] pb-16">
      <header className="sticky top-0 z-30 bg-[#FAF8F3]/95 backdrop-blur-md border-b-2 border-stone-300 px-4 py-3 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d-sm p-2 rounded-xl bg-white text-stone-800"
          aria-label="返回首頁"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-base font-black text-[#2B2B2B]">
          關於 {BRAND.name} 與新手教學
        </h1>
      </header>

      <div className="p-4 space-y-5 text-sm text-[#2B2B2B] leading-relaxed">
        {/* 溫馨水彩繪本主視覺 */}
        <section className="rounded-3xl bg-[#FAF8F3] border-2 border-stone-900 shadow-[0_5px_0_0_#1c1917] overflow-hidden">
          <div className="relative h-48 w-full overflow-hidden border-b-2 border-stone-900/20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/banners/lobby-hero.jpg"
              alt="台灣寵物終身陪伴總站溫馨繪本插畫"
              className="w-full h-full object-cover object-center"
            />
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 text-xs font-black bg-white/95 text-[#2B2B2B] px-3 py-1 rounded-full border-2 border-stone-900 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              站長馬吉的理念
            </span>
          </div>
          <div className="p-5 space-y-2">
            <h2 className="text-base font-black leading-snug text-[#5c3d28]">
              💛 「{BRAND.spiritQuote}」
            </h2>
            <p className="text-xs font-bold text-stone-700 leading-relaxed">
              {BRAND.subtitle}。無論是臨時需要附近「認證良人」幫忙遛狗餵食、記錄毛孩每一天的成長、把回憶永遠保存在時空照相館，或是在彩虹橋花園思念離開的寶貝，這裡永遠是全台飼主最溫暖的家。
            </p>
          </div>
        </section>

        {/* 3 步驟上手 */}
        <section className="space-y-3">
          <h2 className="text-base font-black text-[#2B2B2B] flex items-center gap-1.5">
            <HeartHandshake className="w-5 h-5 text-orange-600" />
            3 步驟開始使用寵物陪伴總站
          </h2>
          <div className="space-y-2.5 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#FAF8F3] border-2 border-stone-900/15">
              <div className="font-black text-[#2B2B2B]">
                1️⃣ 先當訪客逛逛，或用 Google 一鍵登入
              </div>
              <p className="text-stone-700 mt-0.5 font-medium">
                不登入就能逛 9 大功能隔間、和大廳毛孩 AI 互動、看醫院與領養情報；登入後即可建立毛孩名片、報名互助與申請「認證良人」。
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FAF8F3] border-2 border-stone-900/15">
              <div className="font-black text-[#2B2B2B]">
                2️⃣ 點 3×3 娃娃屋隔間，一眼直達你要的功能
              </div>
              <p className="text-stone-700 mt-0.5 font-medium">
                從緊急救援 SOS、行政區互助照顧、300m 街道雷達，到毛孩寫真日記、醫院飼料評測、領養義賣與彩虹橋花園，每個房間都有固定位置。
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FAF8F3] border-2 border-stone-900/15">
              <div className="font-black text-[#2B2B2B]">
                3️⃣ 到「時空回憶照相館」留存最珍貴的瞬間
              </div>
              <p className="text-stone-700 mt-0.5 font-medium">
                上傳你與毛孩的照片，自由設定彼此的年紀與場景，收下毛孩的跨時空悄悄話，把最想珍藏的時刻做成拍立得紀念照。
              </p>
            </div>
          </div>
        </section>

        {/* 安裝到手機桌面 */}
        <section className="p-4 rounded-2xl bg-[#FAF8F3] border-2 border-stone-900/15 space-y-2">
          <h2 className="text-base font-black text-[#2B2B2B] flex items-center gap-1.5">
            <Smartphone className="w-5 h-5 text-orange-600" />
            安裝到手機桌面（免下載 App）
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-xs text-stone-700 font-medium">
            <li>
              <strong>iPhone（Safari）</strong>：點下方「分享」圖示 → 選擇「加入主畫面」→ 點「新增」。
            </li>
            <li>
              <strong>Android（Chrome）</strong>：點右上角選單 → 選擇「安裝應用程式」或「加到主畫面」。
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <section className="space-y-2.5">
          <h2 className="text-base font-black text-[#2B2B2B] flex items-center gap-1.5">
            <Shield className="w-5 h-5 text-emerald-700" />
            常見問題 FAQ
          </h2>
          <div className="space-y-2 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#FAF8F3] border-2 border-stone-900/15">
              <div className="font-black text-[#2B2B2B]">
                Q：街道雷達會暴露我家精確地址嗎？
              </div>
              <p className="text-stone-700 mt-1 font-medium">
                不會！系統只會顯示約 300 公尺範圍的模糊生活圈與行政區，絕不公開門牌；只有雙方確認互助後才會私下聯繫。
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#FAF8F3] border-2 border-stone-900/15">
              <div className="font-black text-[#2B2B2B]">
                Q：真的全部免費使用嗎？
              </div>
              <p className="text-stone-700 mt-1 font-medium">
                是的！本站核心互助、日記、雷達、彩虹橋與回憶照相館皆永久免費提供全台飼主使用，公益周邊義賣則用於協助浪浪急難救助。
              </p>
            </div>
          </div>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}
