"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  RefreshCw,
  Share2,
  ShieldCheck,
  Video,
  MapPin,
  CalendarDays,
  Search,
  CheckCircle2,
  User,
  Hospital,
  ExternalLink,
  X,
} from "lucide-react";
import { TaiwanVectorMap } from "@/components/TaiwanVectorMap";
import { PwaInstallBanner } from "@/components/PwaInstallBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { LoginPromptModal } from "@/components/LoginPromptModal";
import { LobbyPetReception } from "@/components/LobbyPetReception";
import { PetStationFloorplan, type RoomId } from "@/components/PetStationFloorplan";
import { PageVisualHero } from "@/components/PageVisualHero";
import type { RadarPin } from "@/components/PetRadarMap";

const PetRadarMap = dynamic(
  () => import("@/components/PetRadarMap").then((m) => m.PetRadarMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] rounded-3xl border-2 border-stone-900 bg-[#f5efe6] flex items-center justify-center text-xs font-black text-stone-600">
        🗺️ 載入輕量街道雷達地圖中…
      </div>
    ),
  }
);
import {
  BRAND,
  CARE_REQUEST_TYPES,
  TAIWAN_DISTRICTS,
  getCareTypeInfo,
} from "@/lib/petConstants";

interface CareClaim {
  id: string;
  helperId: string;
  helperName: string;
  helperVerified: boolean;
  claimedDates: string[];
  note: string;
}

interface CareItem {
  id: string;
  requestType: string;
  isEmergency: boolean;
  title: string;
  description: string;
  photoUrl: string;
  city: string;
  district: string;
  locationDetail: string;
  googleMapsUrl: string;
  hasHomeCamera: boolean;
  requireVerifiedKeeper: boolean;
  dateSlots: string[];
  startTime: string;
  durationMinutes: number;
  rewardNote: string;
  recommendedVet: string;
  status: string;
  createdAt: string;
  distanceKm: number | null;
  author: {
    id: string;
    displayName: string;
    image: string | null;
    isGuest?: boolean;
    isVerifiedKeeper: boolean;
    keeperHelpCount: number;
  };
  pet: {
    id: string;
    name: string;
    breed: string;
    avatarUrl: string;
    vetName: string;
  } | null;
  claims: CareClaim[];
  isOwner: boolean;
  hasClaimed: boolean;
}

export default function HomePage() {
  const [items, setItems] = useState<CareItem[]>([]);
  const [cityCounts, setCityCounts] = useState<Record<string, number>>({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [isFullMember, setIsFullMember] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginUpgradeOnly, setLoginUpgradeOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const [selectedCity, setSelectedCity] = useState("全台灣");
  const [selectedDistrict, setSelectedDistrict] = useState("全區");
  const [selectedType, setSelectedType] = useState("ALL");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState("");
  const [showMap, setShowMap] = useState(true);
  const [mapMode, setMapMode] = useState<"vector" | "radar">("vector");
  const [radarPins, setRadarPins] = useState<RadarPin[]>([]);
  const [loadingRadar, setLoadingRadar] = useState(false);

  // 分天數接力認領彈窗狀態
  const [claimTarget, setClaimTarget] = useState<CareItem | null>(null);
  const [pickedDates, setPickedDates] = useState<string[]>([]);
  const [claimNote, setClaimNote] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [claimFeedback, setClaimFeedback] = useState("");

  const listRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<HTMLDivElement | null>(null);

  const fetchCareList = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (selectedCity && selectedCity !== "全台灣") sp.set("city", selectedCity);
      if (selectedDistrict && selectedDistrict !== "全區") sp.set("district", selectedDistrict);
      if (selectedType && selectedType !== "ALL") sp.set("type", selectedType);
      if (emergencyOnly) sp.set("emergency", "1");
      if (keyword.trim()) sp.set("q", keyword.trim());
      if (userCoords) {
        sp.set("lat", String(userCoords.lat));
        sp.set("lng", String(userCoords.lng));
      }
      const res = await fetch(`/api/care?${sp.toString()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.items || []);
      setCityCounts(data.cityCounts || {});
      setIsLoggedIn(Boolean(data.isLoggedIn));
      setIsGuest(Boolean(data.isGuest));
      setIsFullMember(Boolean(data.isFullMember));
      setCurrentUserId(data.currentUserId || null);
    } finally {
      setLoading(false);
    }
  }, [selectedCity, selectedDistrict, selectedType, emergencyOnly, keyword, userCoords]);

  useEffect(() => {
    fetchCareList();
  }, [fetchCareList]);

  // 支援從子頁透過隔間總圖跳回首頁特定房間 (?room=SOS | RADAR | CARE)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const r = sp.get("room");
    if (r === "SOS") {
      setEmergencyOnly(true);
      setTimeout(() => listRef.current?.scrollIntoView({ behavior: "smooth" }), 200);
    } else if (r === "RADAR") {
      setShowMap(true);
      setMapMode("radar");
      setTimeout(() => mapRef.current?.scrollIntoView({ behavior: "smooth" }), 200);
    }
  }, []);

  // 懶載入：只有切換到「🗺️ 街道雷達模式」時才抓取附近毛孩與互助座標，首頁零負擔！
  useEffect(() => {
    if (mapMode !== "radar" || !showMap) return;
    let cancelled = false;
    setLoadingRadar(true);
    const sp = new URLSearchParams();
    if (selectedCity && selectedCity !== "全台灣") sp.set("city", selectedCity);
    if (selectedDistrict && selectedDistrict !== "全區") sp.set("district", selectedDistrict);
    fetch(`/api/radar?${sp.toString()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { pins: [] }))
      .then((d) => {
        if (!cancelled) setRadarPins(d.pins || []);
      })
      .finally(() => {
        if (!cancelled) setLoadingRadar(false);
      });
    return () => {
      cancelled = true;
    };
  }, [mapMode, showMap, selectedCity, selectedDistrict]);

  function handleRequestLocation() {
    if (!navigator.geolocation) {
      setGpsError("此瀏覽器不支援定位功能");
      return;
    }
    setLocating(true);
    setGpsError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        setTimeout(() => listRef.current?.scrollIntoView({ behavior: "smooth" }), 120);
      },
      () => {
        setGpsError("無法取得定位，請確認手機已允許瀏覽器定位權限");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  async function handleShareSite() {
    const url = window.location.origin;
    const text = `${BRAND.shareMessage}\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: BRAND.name, text: BRAND.shareMessage, url });
        return;
      } catch {
        // fallback
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      alert("已複製網站分享文字與連結！");
    } catch {
      alert(text);
    }
  }

  async function handleShareItem(item: CareItem) {
    const url = `${window.location.origin}/?city=${encodeURIComponent(item.city)}`;
    const prefix = item.isEmergency ? "🚨【緊急SOS協尋/救援】" : "🐾【飼主互助】";
    const text = `${prefix}${item.title}\n地點：${item.city}${item.district}\n*${BRAND.name}*\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: item.title, text, url });
        return;
      } catch {
        // fallback
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      alert("已複製這則互助/SOS資訊，快轉發給周邊愛狗鄰居！");
    } catch {
      alert(text);
    }
  }

  function openClaimModal(item: CareItem) {
    if (!isLoggedIn) {
      setLoginUpgradeOnly(!item.isEmergency);
      setLoginModalOpen(true);
      return;
    }
    if (isGuest && !item.isEmergency) {
      setLoginUpgradeOnly(true);
      setLoginModalOpen(true);
      return;
    }
    setClaimTarget(item);
    setPickedDates(item.dateSlots.length > 0 ? [item.dateSlots[0]] : []);
    setClaimNote("");
    setClaimFeedback("");
  }

  async function submitClaim(e: React.FormEvent) {
    e.preventDefault();
    if (!claimTarget) return;
    setClaiming(true);
    setClaimFeedback("");
    try {
      const res = await fetch(`/api/care/${claimTarget.id}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claimedDates: pickedDates,
          note: claimNote,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setClaimFeedback(data.error || "認領失敗，請稍後再試");
        return;
      }
      setClaimTarget(null);
      fetchCareList();
    } finally {
      setClaiming(false);
    }
  }

  async function handleResolve(id: string) {
    if (!confirm("確定要將這則任務標記為「已圓滿完成／已尋獲」嗎？")) return;
    await fetch(`/api/care/${id}/claim`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "RESOLVED" }),
    });
    fetchCareList();
  }

  const districts =
    selectedCity !== "全台灣" ? TAIWAN_DISTRICTS[selectedCity] || [] : [];
  const activeHomeRoom: RoomId = emergencyOnly
    ? "SOS"
    : mapMode === "radar"
    ? "RADAR"
    : "CARE";

  return (
    <main className="min-h-screen">
      {/* 頂部固定導覽欄 */}
      <header className="sticky top-0 z-30 bg-[#F4F1EA]/95 backdrop-blur-md border-b-2 border-stone-300/80 px-3 py-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Link href="/creator" className="flex items-center gap-2.5 min-w-0">
            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-stone-900 shadow-[0_3px_0_0_#1c1917] shrink-0 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.logoPhoto}
                alt={`${BRAND.name} 官方 Logo`}
                className="w-full h-full object-cover scale-105"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-[15px] font-black text-stone-950 truncate leading-tight">
                {BRAND.name}
              </h1>
              <p className="text-[11px] font-bold text-orange-700 truncate">
                站長{BRAND.directorName} · 用心延續寵物的愛
              </p>
            </div>
          </Link>

          {isLoggedIn ? (
            <Link
              href="/profile"
              className={`btn-3d-sm px-2.5 py-1.5 rounded-xl text-xs font-black shrink-0 inline-flex items-center gap-1 ${
                isGuest ? "bg-amber-200 text-stone-950" : "bg-white text-stone-950"
              }`}
            >
              <User className="w-3.5 h-3.5 text-orange-600" />
              {isGuest ? "🐾 訪客/升級" : "我的/良人"}
            </Link>
          ) : (
            <button
              onClick={() => {
                setLoginUpgradeOnly(false);
                setLoginModalOpen(true);
              }}
              className="btn-3d-sm bg-amber-300 text-stone-950 px-2.5 py-1.5 rounded-xl text-xs font-black shrink-0 inline-flex items-center gap-1"
            >
              <User className="w-3.5 h-3.5 text-stone-950" />
              訪客/登入
            </button>
          )}
        </div>

        {/* 快捷操作列 */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => fetchCareList()}
            className="btn-3d-sm bg-white text-stone-900 text-[11px] font-black px-2.5 py-1 rounded-xl inline-flex items-center gap-1 shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
            刷新
          </button>
          <button
            onClick={handleShareSite}
            className="btn-3d-sm bg-amber-300 text-stone-950 text-[11px] font-black px-2.5 py-1 rounded-xl inline-flex items-center gap-1 shrink-0"
          >
            <Share2 className="w-3 h-3" />
            分享總站
          </button>
          <Link
            href="/profile"
            className="btn-3d-sm bg-emerald-200 text-stone-950 text-[11px] font-black px-2.5 py-1 rounded-xl inline-flex items-center gap-1 shrink-0"
          >
            <ShieldCheck className="w-3 h-3" />
            認證良人
          </Link>
          <Link
            href="/time-travel"
            className="btn-3d-sm bg-rose-200 text-stone-950 text-[11px] font-black px-2.5 py-1 rounded-xl inline-flex items-center gap-1 shrink-0"
          >
            🕰️ 時空照相館
          </Link>
          <Link
            href="/creator"
            className="btn-3d-sm bg-orange-200 text-stone-950 text-[11px] font-black px-2.5 py-1 rounded-xl inline-flex items-center gap-1 shrink-0"
          >
            🐾 站長馬吉
          </Link>
        </div>
      </header>

      <div className="px-3.5 pt-3 space-y-4">
        <PwaInstallBanner />

        {/* 三級身分快速體驗提示條（Lv.0 / Lv.1 可一鍵操作） */}
        {!isLoggedIn && (
          <button
            onClick={() => {
              setLoginUpgradeOnly(false);
              setLoginModalOpen(true);
            }}
            className="w-full text-left bg-amber-100 hover:bg-amber-200/80 border-2 border-stone-900 shadow-[0_3px_0_0_#1c1917] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 transition"
          >
            <div className="text-xs font-black text-stone-950 leading-snug">
              🐾 免註冊也能用！<span className="text-orange-800">3 秒領取「訪客通行證」</span>
              <span className="block text-[11px] font-bold text-stone-700">
                可建毛孩每日一照、發緊急 SOS、分享醫院與彩虹橋紀念室
              </span>
            </div>
            <span className="shrink-0 bg-stone-950 text-amber-300 text-[11px] font-black px-2.5 py-1 rounded-xl">
              立即試玩 →
            </span>
          </button>
        )}

        {isGuest && (
          <button
            onClick={() => {
              setLoginUpgradeOnly(true);
              setLoginModalOpen(true);
            }}
            className="w-full text-left bg-emerald-50 hover:bg-emerald-100/80 border-2 border-stone-900 shadow-[0_3px_0_0_#1c1917] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 transition"
          >
            <div className="text-xs font-black text-stone-950 leading-snug">
              🐾 目前身分：Lv.1 訪客通行證
              <span className="block text-[11px] font-bold text-emerald-800">
                升級綁定 Google 正式帳號（資料全保留）即可看門牌＆報名到府照顧！
              </span>
            </div>
            <span className="shrink-0 bg-emerald-400 text-stone-950 border border-stone-900 text-[11px] font-black px-2.5 py-1 rounded-xl">
              免費升級 →
            </span>
          </button>
        )}

        {/* 品牌精神主軸 + 大廳毛孩接待處 + 時空回憶照相館入口 + 3×3 立體隔間總部 */}
        <section className="space-y-3">
          <div className="bg-gradient-to-r from-[#fff8ec] via-white to-[#fff2e6] rounded-2xl border-2 border-stone-900 shadow-[0_3px_0_0_#1c1917] px-3.5 py-3 space-y-1">
            <p className="text-[13px] font-black text-[#5c3d28] leading-snug">
              💛 「{BRAND.spiritQuote}」
            </p>
            <p className="text-[11px] font-bold text-stone-600 leading-relaxed">
              {BRAND.subtitle}
            </p>
          </div>

          <LobbyPetReception />

          {/* 🕰️ 時空回憶照相館 — 品牌核心情感企劃入口 */}
          <Link
            href="/time-travel"
            className="group block rounded-3xl border-2 border-stone-900 bg-gradient-to-r from-[#fff3df] via-[#fffaf2] to-[#ffeae6] shadow-[0_4px_0_0_#1c1917] overflow-hidden transition active:translate-y-0.5"
          >
            <div className="flex items-center gap-3 p-3">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-stone-900 shrink-0 bg-amber-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/time-travel/sample-childhood.jpg"
                  alt="時空回憶照相館預覽"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black bg-rose-500 text-white px-2 py-0.5 rounded-full">
                    NEW 靈魂主打
                  </span>
                  <span className="text-[10px] font-black text-amber-800">
                    自由調整主人＆毛孩年紀
                  </span>
                </div>
                <h2 className="text-sm font-black text-stone-950 leading-tight">
                  🕰️ 時空回憶照相館・把愛永遠留存
                </h2>
                <p className="text-[11px] font-bold text-stone-600 leading-snug">
                  讓 6 歲的你抱抱現在的牠，或再抱一次小奶狗時期的寶貝，生成專屬時空紀念照 →
                </p>
              </div>
            </div>
          </Link>

          <Suspense fallback={null}>
            <PetStationFloorplan
              activeRoomOverride={activeHomeRoom}
              onSelectHomeRoom={(room) => {
                if (room === "SOS") {
                  setEmergencyOnly(true);
                  setSelectedType("ALL");
                  setTimeout(
                    () => listRef.current?.scrollIntoView({ behavior: "smooth" }),
                    80
                  );
                } else if (room === "RADAR") {
                  setEmergencyOnly(false);
                  setShowMap(true);
                  setMapMode("radar");
                  setTimeout(
                    () => mapRef.current?.scrollIntoView({ behavior: "smooth" }),
                    80
                  );
                } else {
                  setEmergencyOnly(false);
                  setSelectedType("ALL");
                  setShowMap(true);
                  setMapMode("vector");
                  setTimeout(
                    () => mapRef.current?.scrollIntoView({ behavior: "smooth" }),
                    80
                  );
                }
              }}
            />
          </Suspense>

          {/* 當前功能室的溫馨水彩視覺導引 */}
          {activeHomeRoom === "SOS" ? (
            <PageVisualHero
              compact
              imageSrc="/rooms/sos.jpg"
              imageAlt="緊急救援室插畫"
              badge="🚨 緊急救援室"
              title="狗狗走失協尋・急難現場通報"
              description="發現受傷浪浪或家中毛孩走失？一鍵通報全區鄰居與愛狗夥伴即時支援協尋。"
              accentClass="from-rose-50 via-[#FAF8F3] to-orange-50/70"
              badgeClass="bg-rose-200 text-rose-950"
            />
          ) : activeHomeRoom === "RADAR" ? (
            <PageVisualHero
              compact
              imageSrc="/rooms/radar.jpg"
              imageAlt="街道雷達室插畫"
              badge="📍 街道雷達室"
              title="300m 生活圈・看看附近毛孩鄰居"
              description="保護飼主隱私不暴露門牌，只顯示約 300 公尺內的大略生活圈，找最近能順路遛狗的好鄰居。"
              accentClass="from-emerald-50 via-[#FAF8F3] to-teal-50/70"
              badgeClass="bg-emerald-200 text-emerald-950"
            />
          ) : (
            <PageVisualHero
              compact
              imageSrc="/rooms/care.jpg"
              imageAlt="互助照顧廳插畫"
              badge="🤝 互助照顧廳"
              title="臨時有事免擔心・認證良人到府接力"
              description="找同行政區值得信任的飼主幫忙遛狗、餵食、陪看醫生，也可多人分天數接力照顧。"
              accentClass="from-amber-50 via-[#FAF8F3] to-orange-50/70"
              badgeClass="bg-amber-200 text-stone-900"
            />
          )}
        </section>

        {/* 雙層互動地圖：台灣向量總覽 / 附近毛孩街道雷達（300m 隱私生活圈） */}
        <section ref={mapRef} className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black text-stone-950 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-600" />
              {mapMode === "radar"
                ? "附近毛孩街道雷達（300m 生活圈）"
                : "點選縣市與行政區，找周邊愛狗鄰居"}
            </h2>
            <button
              onClick={() => setShowMap((v) => !v)}
              className="text-xs font-black text-orange-700 underline"
            >
              {showMap ? "收起地圖" : "展開地圖"}
            </button>
          </div>

          {/* 雙層切換按鈕 */}
          {showMap && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMapMode("vector")}
                className={`btn-3d-sm py-2 px-3 rounded-2xl text-xs font-black transition ${
                  mapMode === "vector"
                    ? "bg-orange-400 text-stone-950"
                    : "bg-white text-stone-700"
                }`}
              >
                🇹🇼 台灣縣市向量圖
              </button>
              <button
                type="button"
                onClick={() => setMapMode("radar")}
                className={`btn-3d-sm py-2 px-3 rounded-2xl text-xs font-black transition inline-flex items-center justify-center gap-1 ${
                  mapMode === "radar"
                    ? "bg-emerald-300 text-stone-950"
                    : "bg-white text-stone-700"
                }`}
              >
                <span>🗺️ 附近毛孩雷達</span>
                <span className="text-[9px] bg-stone-950 text-amber-300 px-1.5 py-0.5 rounded-full">
                  300m
                </span>
              </button>
            </div>
          )}

          {showMap && mapMode === "vector" && (
            <TaiwanVectorMap
              selectedCity={selectedCity}
              cityCounts={cityCounts}
              onSelectCity={(city) => {
                setSelectedCity(city);
                setSelectedDistrict("全區");
              }}
              hasGps={Boolean(userCoords)}
              locating={locating}
              gpsError={gpsError}
              onRequestLocation={handleRequestLocation}
            />
          )}

          {showMap && mapMode === "radar" && (
            <div className="space-y-1.5">
              {loadingRadar && radarPins.length === 0 ? (
                <div className="h-[360px] rounded-3xl border-2 border-stone-900 bg-[#f5efe6] flex items-center justify-center text-xs font-black text-stone-600">
                  🐾 正在搜尋附近毛孩生活圈…
                </div>
              ) : (
                <PetRadarMap
                  pins={radarPins}
                  selectedCity={selectedCity}
                  selectedDistrict={selectedDistrict}
                  userCoords={userCoords}
                  onRequestLocate={handleRequestLocation}
                  onSelectCarePin={(careId) => {
                    const el = document.getElementById(`care-card-${careId}`);
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth", block: "center" });
                    } else {
                      listRef.current?.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                />
              )}
            </div>
          )}

          {/* 行政區快選列 */}
          {districts.length > 0 && (
            <div className="bg-white rounded-2xl border-2 border-stone-900 p-3 space-y-2">
              <div className="text-xs font-black text-stone-900">
                📍 {selectedCity} 行政區快選：
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedDistrict("全區")}
                  className={`px-2.5 py-1 rounded-xl text-xs font-black border-2 transition ${
                    selectedDistrict === "全區"
                      ? "bg-orange-400 border-stone-900 text-stone-950"
                      : "bg-[#FAF6F0] border-stone-300 text-stone-700"
                  }`}
                >
                  全部行政區
                </button>
                {districts.map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setSelectedDistrict(d);
                      listRef.current?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`px-2.5 py-1 rounded-xl text-xs font-black border-2 transition ${
                      selectedDistrict === d
                        ? "bg-orange-400 border-stone-900 text-stone-950"
                        : "bg-white border-stone-300 text-stone-800 hover:border-stone-900"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 關鍵字搜尋與類型篩選 */}
        <section ref={listRef} className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜尋行政區、狗狗品種、醫院名稱或關鍵字…"
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-2 border-stone-900 bg-white text-sm font-bold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-300"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => {
                setSelectedType("ALL");
                setEmergencyOnly(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 shrink-0 ${
                selectedType === "ALL" && !emergencyOnly
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-800 border-stone-300"
              }`}
            >
              全部互助 ({items.length})
            </button>
            {CARE_REQUEST_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedType(t.id);
                  setEmergencyOnly(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 shrink-0 ${
                  selectedType === t.id
                    ? "bg-orange-400 text-stone-950 border-stone-900"
                    : "bg-white text-stone-800 border-stone-300"
                }`}
              >
                {t.emoji} {t.shortLabel}
              </button>
            ))}
          </div>
        </section>

        {/* 互助與 SOS 任務列表 */}
        <section className="space-y-3">
          {loading ? (
            <div className="bg-white rounded-3xl border-2 border-stone-200 p-8 text-center text-sm font-bold text-stone-500">
              正在搜尋全台灣熱心飼主互助資訊…
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-stone-900 p-6 text-center space-y-3">
              <div className="text-3xl">🐾</div>
              <p className="text-sm font-black text-stone-900">
                目前這個篩選條件下還沒有求助或 SOS 案件
              </p>
              <p className="text-xs font-medium text-stone-500">
                你可以點擊「清空篩選」看全台互助，或立即發起一則同區互助！
              </p>
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => {
                    setSelectedCity("全台灣");
                    setSelectedDistrict("全區");
                    setSelectedType("ALL");
                    setEmergencyOnly(false);
                    setKeyword("");
                  }}
                  className="btn-3d-sm bg-stone-200 text-stone-900 px-4 py-2 rounded-xl text-xs font-black"
                >
                  看全台灣案件
                </button>
                <Link
                  href="/care/new"
                  className="btn-3d-sm bg-orange-400 text-stone-950 px-4 py-2 rounded-xl text-xs font-black"
                >
                  發起互助 / SOS
                </Link>
              </div>
            </div>
          ) : (
            items.map((item) => {
              const typeInfo = getCareTypeInfo(item.requestType);
              const claimedDateSet = new Set(
                item.claims.flatMap((c) => c.claimedDates)
              );
              return (
                <article
                  key={item.id}
                  id={`care-card-${item.id}`}
                  className={`bg-white rounded-3xl border-2 p-4 space-y-3 ${
                    item.isEmergency
                      ? "border-rose-600 shadow-[0_5px_0_0_#e11d48] ring-2 ring-rose-100"
                      : "border-stone-900 shadow-[0_4px_0_0_#1c1917]"
                  }`}
                >
                  {/* 頂部標籤列 */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${typeInfo.badgeClass}`}
                      >
                        {typeInfo.label}
                      </span>
                      <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-stone-100 text-stone-800 border border-stone-300">
                        📍 {item.city}
                        {item.district}
                        {item.distanceKm !== null ? ` · ${item.distanceKm}km` : ""}
                      </span>
                    </div>
                    <button
                      onClick={() => handleShareItem(item)}
                      className="text-stone-600 hover:text-orange-600 p-1"
                      title="一鍵分享"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 標題與內文 */}
                  <div className="space-y-1.5">
                    <h3 className="text-base font-black text-stone-950 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-stone-700 leading-relaxed whitespace-pre-line">
                      {item.description}
                    </p>
                  </div>

                  {/* 照片 */}
                  {item.photoUrl && (
                    <div className="rounded-2xl overflow-hidden border-2 border-stone-200 max-h-56 bg-stone-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.photoUrl}
                        alt={item.title}
                        className="w-full h-full max-h-56 object-cover"
                      />
                    </div>
                  )}

                  {/* 安全與照護條件標籤 */}
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
                    {item.hasHomeCamera && !item.isEmergency && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300">
                        <Video className="w-3.5 h-3.5" />
                        家中有寵物監視器
                      </span>
                    )}
                    {item.requireVerifiedKeeper && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-100 text-stone-900 border border-amber-400">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                        僅限認證良人接單
                      </span>
                    )}
                    {item.recommendedVet && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-sky-50 text-sky-900 border border-sky-300">
                        <Hospital className="w-3.5 h-3.5" />
                        指定/推薦醫院：{item.recommendedVet}
                      </span>
                    )}
                    {item.googleMapsUrl && (
                      <a
                        href={item.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-orange-50 text-orange-800 border border-orange-300 hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        開啟地圖
                      </a>
                    )}
                  </div>

                  {/* 多日接力分天數進度 */}
                  {item.dateSlots.length > 0 && (
                    <div className="bg-[#FAF6F0] rounded-2xl border border-stone-200 p-2.5 space-y-1.5">
                      <div className="text-[11px] font-black text-stone-800 flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5 text-orange-600" />
                        多日接力照顧日期（已認領 {claimedDateSet.size}/{item.dateSlots.length} 天）：
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {item.dateSlots.map((d) => {
                          const taken = claimedDateSet.has(d);
                          return (
                            <span
                              key={d}
                              className={`text-[11px] font-black px-2 py-0.5 rounded-lg border ${
                                taken
                                  ? "bg-emerald-200 border-emerald-600 text-emerald-950"
                                  : "bg-white border-stone-300 text-stone-700"
                              }`}
                            >
                              {taken ? "✅ " : "⏳ "}
                              {d}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 已伸出援手的鄰居列表 */}
                  {item.claims.length > 0 && (
                    <div className="text-[11px] font-bold text-stone-600 space-y-1">
                      <div className="font-black text-stone-800">
                        🤝 已有 {item.claims.length} 位愛狗鄰居伸出援手：
                      </div>
                      {item.claims.map((c) => (
                        <div key={c.id} className="flex items-center gap-1.5">
                          <span className="font-black text-stone-900">
                            {c.helperName}
                          </span>
                          {c.helperVerified && (
                            <span className="text-[10px] bg-amber-200 text-stone-950 px-1.5 py-0.2 rounded-md font-black">
                              🏅認證良人
                            </span>
                          )}
                          {c.claimedDates.length > 0 && (
                            <span className="text-emerald-700">
                              認領 {c.claimedDates.join("、")}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 底部操作列 */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-100 gap-2">
                    <div className="text-[11px] font-bold text-stone-600 truncate flex items-center gap-1.5">
                      <span className="w-6 h-6 rounded-full overflow-hidden border border-stone-900 bg-white shrink-0 inline-block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.author.image || BRAND.logoPhoto}
                          alt={item.author.displayName}
                          className="w-full h-full object-cover"
                        />
                      </span>
                      <span className="font-black text-stone-900 truncate">
                        {item.author.displayName}
                      </span>
                      {item.author.isVerifiedKeeper && <span>🏅</span>}
                      {item.author.isGuest && (
                        <span className="text-[10px] font-black bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded-md shrink-0">
                          🐾訪客
                        </span>
                      )}
                    </div>

                    {item.isOwner ? (
                      <button
                        onClick={() => handleResolve(item.id)}
                        className="btn-3d-sm bg-emerald-300 text-stone-950 px-3 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1 shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        標記已圓滿完成
                      </button>
                    ) : (
                      <button
                        onClick={() => openClaimModal(item)}
                        className={`btn-3d-sm px-3.5 py-1.5 rounded-xl text-xs font-black shrink-0 ${
                          item.isEmergency
                            ? "bg-rose-600 text-white"
                            : "bg-orange-400 text-stone-950"
                        }`}
                      >
                        {item.hasClaimed
                          ? "已伸出援手（修改）"
                          : item.isEmergency
                          ? "🚨 我來協助協尋/救援"
                          : "🤝 我可以幫忙照顧"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>

        <SiteFooter />
      </div>

      {/* 訪客通行證 / 正式登入 / 無痛升級彈窗 */}
      <LoginPromptModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        upgradeOnly={loginUpgradeOnly}
        currentGuestId={isGuest ? currentUserId : null}
        callbackUrl="/"
      />

      {/* 認領互助／分天數照顧彈窗 */}
      {claimTarget && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md rounded-3xl border-2 border-stone-900 shadow-[0_8px_0_0_#1c1917] p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-black text-stone-950">
                  🤝 伸出援手：{claimTarget.title}
                </h3>
                <p className="text-xs font-bold text-stone-500">
                  地點：{claimTarget.city}
                  {claimTarget.district}
                </p>
              </div>
              <button
                onClick={() => setClaimTarget(null)}
                className="p-1 text-stone-500 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitClaim} className="space-y-3">
              {claimTarget.dateSlots.length > 0 && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-black text-stone-800">
                    勾選你可以幫忙接力的日期（可複選）：
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {claimTarget.dateSlots.map((d) => {
                      const active = pickedDates.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() =>
                            setPickedDates((prev) =>
                              prev.includes(d)
                                ? prev.filter((x) => x !== d)
                                : [...prev, d]
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 ${
                            active
                              ? "bg-emerald-300 border-stone-900 text-stone-950"
                              : "bg-[#FAF6F0] border-stone-300 text-stone-700"
                          }`}
                        >
                          {active ? "✅ " : "+ "}
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-black text-stone-800 mb-1">
                  給飼主的留言與聯絡方式（LINE ID / 可幫忙時段）
                </label>
                <textarea
                  rows={3}
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  placeholder="例如：我住同一個行政區，晚上 7 點後可以過去幫忙遛狗餵飯，我的 LINE 是…"
                  className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium focus:border-stone-900 focus:outline-none bg-[#FAF6F0]"
                />
              </div>

              {claimFeedback && (
                <p className="text-xs font-black text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                  {claimFeedback}
                </p>
              )}

              <button
                type="submit"
                disabled={claiming}
                className="btn-3d w-full bg-orange-400 text-stone-950 font-black py-3 rounded-2xl text-sm disabled:opacity-50"
              >
                {claiming ? "送出中…" : "確認伸出援手 🐾"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
