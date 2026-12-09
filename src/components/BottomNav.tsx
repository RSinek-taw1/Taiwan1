"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Plus, Users, User } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white border-t-2 border-stone-900/15 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] z-40 pb-safe">
      <div className="grid grid-cols-4 items-center px-1.5 pt-2 pb-1 gap-1">
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 py-1.5 rounded-2xl transition-all active:scale-95 ${
            isActive("/")
              ? "bg-stone-900 text-white font-black shadow-xs"
              : "text-stone-700 font-bold hover:bg-stone-100"
          }`}
        >
          <Compass className="w-5 h-5" strokeWidth={2.5} />
          <span className="text-[11px] leading-tight">找別人的團+1</span>
        </Link>

        <Link
          href="/create"
          className="flex flex-col items-center -mt-4 group"
        >
          <div
            className={`w-12 h-12 rounded-2xl border-2 border-white bg-gradient-to-br from-orange-500 to-rose-600 text-white shadow-lg shadow-orange-500/35 flex items-center justify-center group-active:scale-95 transition-transform ${
              isActive("/create") ? "ring-2 ring-stone-900" : ""
            }`}
          >
            <Plus className="w-6 h-6" strokeWidth={3} />
          </div>
          <span
            className={`text-[11px] mt-1 leading-tight font-black ${
              isActive("/create") ? "text-orange-600" : "text-stone-900"
            }`}
          >
            發起開團+1
          </span>
        </Link>

        <Link
          href="/my-squads"
          className={`flex flex-col items-center gap-0.5 py-1.5 rounded-2xl transition-all active:scale-95 ${
            isActive("/my-squads")
              ? "bg-stone-900 text-white font-black shadow-xs"
              : "text-stone-700 font-bold hover:bg-stone-100"
          }`}
        >
          <Users className="w-5 h-5" strokeWidth={2.5} />
          <span className="text-[11px] leading-tight">我的組隊</span>
        </Link>

        <Link
          href="/profile"
          className={`flex flex-col items-center gap-0.5 py-1.5 rounded-2xl transition-all active:scale-95 ${
            isActive("/profile")
              ? "bg-stone-900 text-white font-black shadow-xs"
              : "text-stone-700 font-bold hover:bg-stone-100"
          }`}
        >
          <User className="w-5 h-5" strokeWidth={2.5} />
          <span className="text-[11px] leading-tight">個人專頁</span>
        </Link>
      </div>
    </nav>
  );
}
