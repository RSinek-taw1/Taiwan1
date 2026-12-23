"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartHandshake, Camera, Siren, BookHeart, Sparkles } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white/95 backdrop-blur-md border-t-2 border-stone-200 shadow-[0_-6px_20px_rgba(0,0,0,0.06)] z-40 pb-safe">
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
          <span className="text-[10px] leading-tight">互助SOS</span>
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
  );
}
