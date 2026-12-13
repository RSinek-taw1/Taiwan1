import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="px-4 py-6 mt-4 border-t border-stone-200 text-center space-y-2 pb-24">
      <div className="text-xs font-black text-stone-700">
        台灣人揪團組隊交友萬用搜尋器 · Taiwan+1
      </div>
      <div className="flex items-center justify-center gap-3 text-[11px] font-bold text-stone-500">
        <Link href="/about" className="hover:text-orange-600">
          關於與教學
        </Link>
        <span>·</span>
        <Link href="/creator" className="hover:text-orange-600">
          私信站長卡皮88
        </Link>
        <span>·</span>
        <Link href="/privacy" className="hover:text-orange-600">
          隱私權政策
        </Link>
        <span>·</span>
        <Link href="/terms" className="hover:text-orange-600">
          服務條款與安全守則
        </Link>
      </div>
      <div className="text-[10px] text-stone-400">
        全台灣24小時365天隨時隨地找伴+1，支持永久免費使用
      </div>
      <div className="text-[10px] text-stone-400 max-w-sm mx-auto leading-relaxed">
        本平台僅為免費交流空間，一切活動內容（含政治、宗教等）均與站方無關，若有法律責任請各用戶自負。
      </div>
    </footer>
  );
}
