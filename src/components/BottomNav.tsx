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
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white/95 backdrop-blur-md border-t border-stone-200/80 z-40 pb-safe">
      <div className="grid grid-cols-4 items-center px-2 pt-2 pb-1">
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 py-1 transition-colors ${
            isActive("/") ? "text-orange-600 font-bold" : "text-stone-500 hover:text-stone-800"
          }`}
        >
          <Compass className="w-5 h-5" strokeWidth={isActive("/") ? 2.5 : 2} />
          <span className="text-[11px]">探索揪團</span>
        </Link>

        <Link
          href="/create"
          className="flex flex-col items-center -mt-5 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/30 flex items-center justify-center group-active:scale-95 transition-transform">
            <Plus className="w-6 h-6" strokeWidth={3} />
          </div>
          <span
            className={`text-[11px] mt-1 ${
              isActive("/create") ? "text-orange-600 font-bold" : "text-stone-600 font-medium"
            }`}
          >
            發起 +1
          </span>
        </Link>

        <Link
          href="/my-squads"
          className={`flex flex-col items-center gap-0.5 py-1 transition-colors ${
            isActive("/my-squads") ? "text-orange-600 font-bold" : "text-stone-500 hover:text-stone-800"
          }`}
        >
          <Users className="w-5 h-5" strokeWidth={isActive("/my-squads") ? 2.5 : 2} />
          <span className="text-[11px]">我的組隊</span>
        </Link>

        <Link
          href="/profile"
          className={`flex flex-col items-center gap-0.5 py-1 transition-colors ${
            isActive("/profile") ? "text-orange-600 font-bold" : "text-stone-500 hover:text-stone-800"
          }`}
        >
          <User className="w-5 h-5" strokeWidth={isActive("/profile") ? 2.5 : 2} />
          <span className="text-[11px]">個人專頁</span>
        </Link>
      </div>
    </nav>
  );
}
