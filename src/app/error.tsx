"use client";

import Link from "next/link";
import { RefreshCw, Home } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#faf6f0] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <div className="text-5xl">😵‍💫</div>
      <h1 className="text-xl font-black text-stone-800">頁面剛剛打個噴嚏</h1>
      <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
        暫時發生一點小狀況，點下方按鈕重新整理通常就能恢復正常！
      </p>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={reset}
          className="btn-3d inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 text-sm font-black"
        >
          <RefreshCw className="w-4 h-4" />
          重新整理
        </button>
        <Link
          href="/"
          className="btn-3d inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl bg-white text-stone-800 text-sm font-black"
        >
          <Home className="w-4 h-4" />
          回首頁
        </Link>
      </div>
    </main>
  );
}
