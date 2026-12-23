"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type RoomId =
  | "SOS"
  | "CARE"
  | "RADAR"
  | "PETS"
  | "VETS"
  | "ADOPT"
  | "MERCH"
  | "MEMORIAL"
  | "DIRECTOR";

export interface StationStats {
  sos: number;
  care: number;
  pets: number;
  vets: number;
  adopt: number;
  merch: number;
  memorials: number;
}

interface PetStationFloorplanProps {
  /** 首頁可傳入即時操作回呼，點擊首頁三間房直接平滑捲動或切換雷達，不重整頁面 */
  activeRoomOverride?: RoomId;
  onSelectHomeRoom?: (room: "SOS" | "CARE" | "RADAR") => void;
  onNavigate?: () => void;
  compact?: boolean;
}

interface RoomDef {
  id: RoomId;
  name: string;
  sub: string;
  href: string;
  floorBg: string;
  rugBorder: string;
  pillBg: string;
  sceneEmoji: string;
  propLeft: string;
  propRight: string;
  bubbleBg: string;
  bubbleIcon: string;
  statKey?: keyof StationStats;
  staticBubble?: string;
}

/**
 * 固定位置 3 × 3 隔間總部（絕不變動位置，建立使用者空間記憶！）
 * Row 1：緊急救援室 ｜ 互助照顧廳 ｜ 街道雷達室
 * Row 2：毛孩寫真館 ｜ 醫院飼料館 ｜ 領養愛心屋
 * Row 3：公益義賣舖 ｜ 彩虹橋花園 ｜ 站長馬吉室
 */
const FIXED_ROOMS: RoomDef[] = [
  {
    id: "SOS",
    name: "緊急救援室",
    sub: "走失協尋急救",
    href: "/?room=SOS",
    floorBg: "bg-[#FFE5E8]",
    rugBorder: "border-[#F8B4BD]",
    pillBg: "bg-[#D93848] text-white",
    sceneEmoji: "🐕‍🦺",
    propLeft: "🚨",
    propRight: "📣",
    bubbleBg: "bg-[#E03131] text-white",
    bubbleIcon: "🚨",
    statKey: "sos",
  },
  {
    id: "CARE",
    name: "互助照顧廳",
    sub: "遛狗餵食接力",
    href: "/?room=CARE",
    floorBg: "bg-[#FFF0DB]",
    rugBorder: "border-[#F6C891]",
    pillBg: "bg-[#C96B28] text-white",
    sceneEmoji: "🦮",
    propLeft: "🥣",
    propRight: "📹",
    bubbleBg: "bg-[#E8590C] text-white",
    bubbleIcon: "✋",
    statKey: "care",
  },
  {
    id: "RADAR",
    name: "街道雷達室",
    sub: "300m附近毛孩",
    href: "/?room=RADAR",
    floorBg: "bg-[#DEF7EC]",
    rugBorder: "border-[#9CE0C2]",
    pillBg: "bg-[#2F855A] text-white",
    sceneEmoji: "🐶",
    propLeft: "🗺️",
    propRight: "📍",
    bubbleBg: "bg-[#2B8A3E] text-white",
    bubbleIcon: "✓",
    staticBubble: "300m",
  },
  {
    id: "PETS",
    name: "毛孩寫真館",
    sub: "每日一照日記",
    href: "/pets",
    floorBg: "bg-[#FEF5D4]",
    rugBorder: "border-[#F3D57C]",
    pillBg: "bg-[#B7791F] text-white",
    sceneEmoji: "📸",
    propLeft: "🦴",
    propRight: "🪴",
    bubbleBg: "bg-[#D97706] text-white",
    bubbleIcon: "🐾",
    statKey: "pets",
  },
  {
    id: "VETS",
    name: "醫院飼料館",
    sub: "24H醫院評測",
    href: "/resources?tab=VET",
    floorBg: "bg-[#E2F1FD]",
    rugBorder: "border-[#A5D3F5]",
    pillBg: "bg-[#2B6CB0] text-white",
    sceneEmoji: "🏥",
    propLeft: "🩺",
    propRight: "🥫",
    bubbleBg: "bg-[#1C7ED6] text-white",
    bubbleIcon: "🏥",
    statKey: "vets",
  },
  {
    id: "ADOPT",
    name: "領養愛心屋",
    sub: "送養急難募款",
    href: "/resources?tab=ADOPT",
    floorBg: "bg-[#E6F7E2]",
    rugBorder: "border-[#A7DFA0]",
    pillBg: "bg-[#388E3C] text-white",
    sceneEmoji: "🏡",
    propLeft: "💚",
    propRight: "🐶",
    bubbleBg: "bg-[#2F9E44] text-white",
    bubbleIcon: "💚",
    statKey: "adopt",
  },
  {
    id: "MERCH",
    name: "公益義賣舖",
    sub: "可愛周邊義賣",
    href: "/resources?tab=MERCH",
    floorBg: "bg-[#FCE6F0]",
    rugBorder: "border-[#F4B4D1]",
    pillBg: "bg-[#B83280] text-white",
    sceneEmoji: "🎁",
    propLeft: "🛍️",
    propRight: "🧸",
    bubbleBg: "bg-[#C2255C] text-white",
    bubbleIcon: "🛍️",
    statKey: "merch",
  },
  {
    id: "MEMORIAL",
    name: "彩虹橋花園",
    sub: "離世數位陪伴",
    href: "/memorial",
    floorBg: "bg-[#EEE8FD]",
    rugBorder: "border-[#C7B6F5]",
    pillBg: "bg-[#5B47B0] text-white",
    sceneEmoji: "🌈",
    propLeft: "🕯️",
    propRight: "☁️",
    bubbleBg: "bg-[#6741D9] text-white",
    bubbleIcon: "✨",
    statKey: "memorials",
  },
  {
    id: "DIRECTOR",
    name: "站長馬吉室",
    sub: "認證良人/專頁",
    href: "/creator",
    floorBg: "bg-[#F5EDE2]",
    rugBorder: "border-[#D8C3A5]",
    pillBg: "bg-[#6D4C3D] text-white",
    sceneEmoji: "🏅",
    propLeft: "☕",
    propRight: "🐾",
    bubbleBg: "bg-[#8C5A3C] text-white",
    bubbleIcon: "🏅",
    staticBubble: "馬吉",
  },
];

export function PetStationFloorplan({
  activeRoomOverride,
  onSelectHomeRoom,
  onNavigate,
  compact = false,
}: PetStationFloorplanProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [stats, setStats] = useState<StationStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/station-stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d) setStats(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // 判斷目前所在隔間（讓使用者一眼知道自己在哪一間房！）
  const currentRoom: RoomId = (() => {
    if (activeRoomOverride) return activeRoomOverride;
    if (pathname.startsWith("/pets")) return "PETS";
    if (pathname.startsWith("/memorial")) return "MEMORIAL";
    if (pathname.startsWith("/creator") || pathname.startsWith("/profile")) return "DIRECTOR";
    if (pathname.startsWith("/resources")) {
      const tab = searchParams.get("tab") || "VET";
      if (tab === "ADOPT" || tab === "FUNDRAISE") return "ADOPT";
      if (tab === "MERCH") return "MERCH";
      return "VETS";
    }
    const roomParam = searchParams.get("room");
    if (roomParam === "SOS") return "SOS";
    if (roomParam === "RADAR") return "RADAR";
    return "CARE";
  })();

  function handleRoomClick(room: RoomDef) {
    if (
      onSelectHomeRoom &&
      (room.id === "SOS" || room.id === "CARE" || room.id === "RADAR")
    ) {
      onSelectHomeRoom(room.id);
      if (onNavigate) onNavigate();
      return;
    }
    router.push(room.href);
    if (onNavigate) onNavigate();
  }

  return (
    <div className="space-y-2">
      {/* 標題列 */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <span className="text-base">🏡</span>
          <h2 className="text-sm font-black text-stone-950">
            總站立體隔間導覽（固定位置）
          </h2>
        </div>
        <span className="text-[10px] font-black bg-amber-200 text-stone-950 border border-stone-900 px-2 py-0.5 rounded-full">
          點房間直接進入
        </span>
      </div>

      {/* 外層胡桃木屋框架（還原參考圖的木質隔間模型感！） */}
      <div
        className="relative rounded-[26px] p-2.5 shadow-[0_6px_0_0_#4a3222]"
        style={{
          background: "linear-gradient(180deg, #7A5438 0%, #63422B 100%)",
          border: "2.5px solid #2d1e14",
        }}
      >
        {/* 屋頂三扇小窗戶裝飾（呼應參考圖上方窗戶！） */}
        <div className="flex items-center justify-around px-6 pb-2">
          {[0, 1, 2].map((w) => (
            <div
              key={w}
              className="w-12 h-2.5 rounded-sm bg-[#FFFDF7] border border-[#C69C6D] shadow-inner flex overflow-hidden"
            >
              <div className="flex-1 border-r border-[#D9B68C]" />
              <div className="flex-1" />
            </div>
          ))}
        </div>

        {/* 淺色木地板走道底層 */}
        <div
          className="rounded-2xl p-2 grid grid-cols-3 gap-2"
          style={{
            background:
              "repeating-linear-gradient(90deg, #F3E4CD 0px, #F3E4CD 18px, #EDD9BC 18px, #EDD9BC 20px)",
            boxShadow: "inset 0 2px 6px rgba(99,66,43,0.22)",
          }}
        >
          {FIXED_ROOMS.map((room) => {
            const isHere = currentRoom === room.id;
            const countVal =
              room.statKey && stats ? stats[room.statKey] : null;
            const showBubble =
              (countVal !== null && countVal > 0) || Boolean(room.staticBubble);

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => handleRoomClick(room)}
                className={`group relative ${room.floorBg} ${
                  compact ? "min-h-[86px] p-1.5" : "min-h-[104px] p-2"
                } rounded-2xl border-2 ${
                  isHere
                    ? "border-stone-950 ring-2 ring-amber-400 shadow-[0_3px_0_0_#1c1917] -translate-y-0.5"
                    : `${room.rugBorder} hover:border-stone-900 shadow-[0_2px_0_0_rgba(99,66,43,0.22)]`
                } flex flex-col items-center justify-between transition-all active:translate-y-0.5 text-center overflow-visible`}
              >
                {/* 右上／左上漂浮對話氣泡（像參考圖的橘色 ✋ 2、紅色 1、綠色 ✓） */}
                {showBubble && (
                  <div
                    className={`absolute -top-2 -left-1 z-10 ${room.bubbleBg} border-[1.5px] border-stone-950 rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none shadow-sm flex items-center gap-0.5`}
                  >
                    <span>{room.bubbleIcon}</span>
                    {countVal !== null && countVal > 0 ? (
                      <span>{countVal}</span>
                    ) : room.staticBubble ? (
                      <span className="text-[9px]">{room.staticBubble}</span>
                    ) : null}
                  </div>
                )}

                {/* 「📍你在這」定位徽章 */}
                {isHere && (
                  <div className="absolute -top-2 -right-1 z-10 bg-stone-950 text-amber-300 text-[9px] font-black px-1.5 py-0.5 rounded-full border border-amber-300 shadow-sm">
                    你在這
                  </div>
                )}

                {/* 房間內部可愛立體陳設小場景 */}
                <div className="w-full flex items-center justify-center gap-1 pt-2 pb-1">
                  <span className="text-xs opacity-80 -translate-y-0.5">
                    {room.propLeft}
                  </span>
                  <span
                    className={`${
                      compact ? "text-2xl" : "text-[28px]"
                    } leading-none drop-shadow-sm group-hover:scale-110 transition-transform`}
                  >
                    {room.sceneEmoji}
                  </span>
                  <span className="text-xs opacity-80 translate-y-0.5">
                    {room.propRight}
                  </span>
                </div>

                {/* 房間門牌膠囊（完全比照參考圖底部彩色圓角名牌！） */}
                <div className="w-full space-y-0.5">
                  <div
                    className={`inline-block max-w-full truncate px-2 py-0.5 rounded-full text-[11px] font-black shadow-xs ${room.pillBg}`}
                  >
                    {room.name}
                  </div>
                  {!compact && (
                    <div className="text-[9px] font-extrabold text-stone-600 truncate">
                      {room.sub}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* 底部大門門墊提示 */}
        <div className="flex items-center justify-between px-2 pt-1.5 text-[10px] font-black text-[#F5E6D3]">
          <span>🚪 台灣寵物終身陪伴總站</span>
          <span>每間房位置永久固定 · 一眼直達</span>
        </div>
      </div>
    </div>
  );
}
