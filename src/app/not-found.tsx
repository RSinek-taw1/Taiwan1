import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#faf6f0] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <div className="text-5xl">🧭</div>
      <h1 className="text-xl font-black text-stone-800">找不到這個頁面或揪團已刪除</h1>
      <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
        這篇揪團可能已被主揪取消或連結有誤，回首頁看看全台灣正在招募中的新夥伴吧！
      </p>
      <Link
        href="/"
        className="btn-3d inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 text-sm font-black"
      >
        <Compass className="w-4 h-4" />
        回到首頁找團 +1
      </Link>
    </main>
  );
}
