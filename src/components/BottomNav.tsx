"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartHandshake,
  Camera,
  Siren,
  BookHeart,
  Sparkles,
  LayoutGrid,
  X,
} from "lucide-react";
import { PetStationFloorplan } from "@/components/PetStationFloorplan";

export function BottomNav() {
  const pathname = usePathname();
  const [floorplanOpen, setFloorplanOpen] = useState(false);

  if (pathname === "/login") return null;

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  return (
    <>
      {/* 懸浮「🏡 總站隔間」快捷按鈕（在任何子頁都能一鍵打開固定 3×3 隔間總圖，立刻知道自己在哪間房） */}
      {pathname !== "/" && (
        <button
          type="button"
          onClick={() => setFloorplanOpen(true)}
          className="fixed bottom-20 right-3 z-40 btn-3d-sm bg-[#7A5438] text-[#FFFDF7] px-3 py-2 rounded-full text-xs font-black inline-flex items-center gap-1.5 shadow-lg"
          aria-label="打開總站隔間總覽"
        >
          <LayoutGrid className="w-4 h-4 text-amber-300" />
          <span>🏡 隔間總圖</span>
        </button>
      )}

      {/* 隔間總圖彈出抽屜 */}
      {floorplanOpen && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          onClick={() => setFloorplanOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#F4F1EA] rounded-3xl border-2 border-stone-900 p-4 space-y-2 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-stone-700">
                📍 點選任一固定隔間立即切換
              </span>
              <button
                type="button"
                onClick={() => setFloorplanOpen(false)}
                className="p-1.5 rounded-full bg-white border border-stone-300 text-stone-700"
                aria-label="關閉隔間總覽"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <Suspense fallback={null}>
              <PetStationFloorplan
                compact={true}
                onNavigate={() => setFloorplanOpen(false)}
              />
            </Suspense>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-[#FAF8F3]/95 backdrop-blur-md border-t-2 border-stone-300/80 shadow-[0_-6px_20px_rgba(43,43,43,0.06)] z-40 pb-safe">
        <div className="grid grid-cols-5 items-center px-1 pt-2 pb-1 gap-0.5">
          <Link
            href="/"
            className={`flex flex-col items-center gap-0.5 py-1.5 rounded-2xl transition-all active:scale-95 ${
              isActive("/")
                ? "bg-orange-100 text-stone-950 font-black"
                : "bg-white text-stone-600 font-bold hover:bg-stone-50"
            }`}
          >
            <HeartHandshake className="w-5 h-5 text-orange-600" strokeWidth={2.5} />
            <span className="text-[10px] leading-tight">隔間總站</span>
          </Link>

          <Link
            href="/pets"
            className={`flex flex-col items-center gap-0.5 py-1.5 rounded-2xl transition-all active:scale-95 ${
              isActive("/pets")
                ? "bg-amber-100 text-stone-950 font-black"
                : "bg-white text-stone-600 font-bold hover:bg-stone-50"
            }`}
          >
            <Camera className="w-5 h-5 text-amber-600" strokeWidth={2.5} />
            <span className="text-[10px] leading-tight">毛孩日記</span>
          </Link>

          <Link href="/care/new" className="flex flex-col items-center -mt-5 group">
            <div
              className={`btn-3d-sm w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center ${
                isActive("/care/new") ? "ring-2 ring-rose-300" : ""
              }`}
            >
              <Siren className="w-6 h-6" strokeWidth={2.6} />
            </div>
            <span
              className={`text-[10px] mt-1 leading-tight font-black ${
                isActive("/care/new") ? "text-rose-600" : "text-stone-900"
              }`}
            >
              求助/SOS
            </span>
          </Link>

          <Link
            href="/resources"
            className={`flex flex-col items-center gap-0.5 py-1.5 rounded-2xl transition-all active:scale-95 ${
              isActive("/resources")
                ? "bg-emerald-100 text-stone-950 font-black"
                : "bg-white text-stone-600 font-bold hover:bg-stone-50"
            }`}
          >
            <BookHeart className="w-5 h-5 text-emerald-600" strokeWidth={2.5} />
            <span className="text-[10px] leading-tight">情報公益</span>
          </Link>

          <Link
            href="/memorial"
            className={`flex flex-col items-center gap-0.5 py-1.5 rounded-2xl transition-all active:scale-95 ${
              isActive("/memorial")
                ? "bg-indigo-100 text-stone-950 font-black"
                : "bg-white text-stone-600 font-bold hover:bg-stone-50"
            }`}
          >
            <Sparkles className="w-5 h-5 text-indigo-600" strokeWidth={2.5} />
            <span className="text-[10px] leading-tight">彩虹橋</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
