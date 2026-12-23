import Link from "next/link";
import { BRAND } from "@/lib/petConstants";

export function SiteFooter() {
  return (
    <footer className="px-4 py-6 mt-6 border-t border-stone-200 text-center space-y-2 pb-24">
      <div className="text-xs font-black text-stone-800">
        🐾 {BRAND.name} · 站長{BRAND.directorName}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-bold text-stone-500">
        <Link href="/creator" className="hover:text-orange-600">
          站長馬吉專頁
        </Link>
        <span>·</span>
        <Link href="/profile" className="hover:text-orange-600">
          申請認證良人
        </Link>
        <span>·</span>
        <Link href="/privacy" className="hover:text-orange-600">
          隱私權政策
        </Link>
        <span>·</span>
        <Link href="/terms" className="hover:text-orange-600">
          免責與互助安全守則
        </Link>
      </div>
      <div className="text-[11px] font-medium text-stone-500">
        {BRAND.subtitle}
      </div>
      <div className="text-[10px] text-stone-400 max-w-sm mx-auto leading-relaxed">
        本平台為全台寵物飼主互助交流與資訊分享空間，所有到府照護、急難救助與領養資訊均由用戶自主聯繫確認；公益捐款請逕洽合法立案公益團體或動物醫院專案，站方不經手私人款項。
      </div>
    </footer>
  );
}
