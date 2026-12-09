"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Clock,
  Users,
  Lock,
  Globe,
  Sparkles,
  MessageCircle,
  ChevronRight,
  LogIn,
  Navigation,
  Zap,
  Map as MapIcon,
  CalendarClock,
  Timer,
  Bookmark,
  RotateCcw,
  ArrowUp,
  RefreshCw,
} from "lucide-react";
import {
  formatDuration,
  getCategoryDisplay,
  TAIWAN_CITIES,
} from "@/lib/constants";
import { getOrCreateGuestId } from "@/lib/guestId";
import { Avatar } from "@/components/Avatar";
import { LoginPromptModal } from "@/components/LoginPromptModal";
import { PwaInstallBanner } from "@/components/PwaInstallBanner";
import { TaiwanVectorMap } from "@/components/TaiwanVectorMap";
import { SquadWizardModal, type WizardFilterResult } from "@/components/SquadWizardModal";
import { ReactionBar } from "@/components/ReactionBar";
import { CategoryAccordionPicker } from "@/components/CategoryAccordionPicker";
import { SectionDivider } from "@/components/SectionDivider";

interface GuestPost {
  id: string;
  locked: true;
  title: string;
  category: string;
  customCategory?: string;
  isOnline: boolean;
  city: string;
  likeCount: number;
  bookmarkCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
}

interface MemberPost {
  id: string;
  locked: false;
  title: string;
  category: string;
  customCategory?: string;
  isOnline: boolean;
  city: string;
  district: string;
  locationDetail: string;
  googleMapsUrl: string;
  distanceKm: number | null;
  recruitEndTime: string | null;
  startTime: string;
  durationMinutes: number;
  timeFlexibility: string;
  description: string;
  maxMembers: number;
  memberCount: number;
  status: string;
  isJoined: boolean;
  isHost: boolean;
  commentCount: number;
  messageCount: number;
  likeCount: number;
  bookmarkCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  author: {
    id: string | null;
    displayName: string;
    isAnonymous: boolean;
    image: string | null;
    avatarColor: string;
  };
}

type FeedPost = GuestPost | MemberPost;

interface CurrentUser {
  id: string;
  displayName: string;
  isAnonymous: boolean;
  image: string | null;
  avatarColor: string;
}

function formatTaiwanTime(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);

  const hhmm = date.toLocaleTimeString("zh-TW", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  if (isSameDay(date, now)) return `今天 ${hhmm}`;
  if (isSameDay(date, tomorrow)) return `明天 ${hhmm}`;
  return `${date.getMonth() + 1}/${date.getDate()} ${hhmm}`;
}

export default function HomePage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [quickJoin, setQuickJoin] = useState<FeedPost[]>([]);
  const [cityCounts, setCityCounts] = useState<Record<string, number>>({});
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [mode, setMode] = useState<"all" | "offline" | "online">("all");
  const [city, setCity] = useState("all");
  const [category, setCategory] = useState("all");
  const [duration, setDuration] = useState<"all" | "short" | "medium" | "long">("all");
  const [sort, setSort] = useState<string>("latest");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [query, setQuery] = useState("");

  // Geolocation
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState("");

  // UI toggles
  const [showMap, setShowMap] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);

  const feedRef = useRef<HTMLElement | null>(null);

  const hasActiveFilters =
    mode !== "all" ||
    city !== "all" ||
    category !== "all" ||
    duration !== "all" ||
    sort !== "latest" ||
    onlyBookmarked ||
    query.trim() !== "";

  const requestLocation = useCallback((alsoSortNearest = true) => {
    if (!("geolocation" in navigator)) {
      setGpsError("你的瀏覽器不支援手機定位功能");
      return;
    }
    setLocating(true);
    setGpsError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        if (alsoSortNearest) {
          setSort("nearest");
        }
        setLocating(false);
      },
      () => {
        setGpsError("無法取得定位，請確認手機已允許瀏覽器定位權限");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (mode !== "all") params.set("mode", mode);
      if (city !== "all") params.set("city", city);
      if (category !== "all") params.set("category", category);
      if (duration !== "all") params.set("duration", duration);
      if (sort !== "latest") params.set("sort", sort);
      if (onlyBookmarked) params.set("mine", "bookmarked");
      if (query.trim()) params.set("q", query.trim());
      if (coords) {
        params.set("lat", String(coords.lat));
        params.set("lng", String(coords.lng));
      }
      const guestId = getOrCreateGuestId();
      if (guestId) params.set("guestId", guestId);

      const res = await fetch(`/api/posts?${params.toString()}`);
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setCityCounts(data.cityCounts || {});
      setQuickJoin(Array.isArray(data.quickJoin) ? data.quickJoin : []);
      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [mode, city, category, duration, sort, onlyBookmarked, query, coords]);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      loadFeed();
    }, 150);
    return () => clearTimeout(t);
  }, [loadFeed]);

  function handleClearAllFilters() {
    setMode("all");
    setCity("all");
    setCategory("all");
    setDuration("all");
    setSort("latest");
    setOnlyBookmarked(false);
    setQuery("");
  }

  function handleBackToTopAndRefresh() {
    setRefreshing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    loadFeed();
  }

  function handleWizardApply(res: WizardFilterResult) {
    setMode(res.mode);
    setDuration(res.duration);
    setCategory(res.category);
    setOnlyBookmarked(false);
    setShowMap(false);
    if (res.useNearest) {
      requestLocation(true);
    } else {
      setSort("soonest");
    }
    setTimeout(() => {
      feedRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 150);
  }

  return (
    <main className="min-h-screen">
      {/* Top Sticky Brand Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-stone-900/10 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg bg-stone-900 text-white font-black text-xs tracking-tight">
                Taiwan+1
              </span>
              <h1 className="text-base font-black text-stone-900 tracking-tight">
                全台灣組隊搜尋器
              </h1>
            </div>
            <p className="text-[11px] text-stone-600 mt-0.5 font-bold">
              全台揪團組隊隨時隨地+1 · 永久免費使用
            </p>
          </div>

          {user ? (
            <Link
              href="/profile"
              className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white border-2 border-stone-900 shadow-xs hover:bg-stone-100 transition-colors active:scale-95"
            >
              <Avatar
                displayName={user.displayName}
                image={user.image}
                avatarColor={user.avatarColor}
                isAnonymous={user.isAnonymous}
                size="sm"
              />
              <span className="text-xs font-black text-stone-900 max-w-[72px] truncate">
                {user.isAnonymous ? "匿名中" : user.displayName}
              </span>
            </Link>
          ) : (
            <button
              onClick={() => setLoginModalOpen(true)}
              className="btn-3d-sm flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 text-white text-xs font-black"
            >
              <LogIn className="w-3.5 h-3.5 text-orange-400" />
              登入 / +1
            </button>
          )}
        </div>
      </header>

      <PwaInstallBanner />

      {/* Clean White Mission Banner */}
      <section className="mx-4 mt-3 p-3.5 rounded-3xl bg-white border-2 border-stone-200">
        <div className="flex items-center gap-1.5 text-stone-900 text-xs font-black">
          <Sparkles className="w-3.5 h-3.5 text-orange-500" />
          <span>沒有人應該一個人，一起終結孤單！</span>
        </div>
        <p className="text-xs text-stone-600 leading-relaxed mt-1 font-medium">
          讓全台灣人任何空出的時間，都可以找到志同道合的夥伴——戶外運動、重訓游泳、逛展探店、喝咖啡閱讀，甚至線上打遊戲看直播！
        </p>
      </section>

      {/* HUGE CENTERED WIZARD CTA BUTTON — ABOVE ALL ACTIVITIES */}
      <section className="px-4 mt-4">
        <button
          type="button"
          onClick={() => setWizardOpen(true)}
          className="btn-3d-lg w-full py-4 px-5 rounded-3xl bg-gradient-to-r from-orange-500 via-rose-500 to-violet-600 text-white hover:brightness-105 flex flex-col items-center justify-center text-center gap-1"
        >
          <div className="flex items-center justify-center gap-2 text-lg font-black tracking-wide">
            <Sparkles className="w-5 h-5 fill-yellow-300 text-yellow-200" />
            <span>精靈幫我選！</span>
            <Sparkles className="w-5 h-5 fill-yellow-300 text-yellow-200" />
          </div>
          <div className="text-xs font-bold text-white/95">
            我想找團加 🙋 還是當主揪開團 📣 ？點我一步步照心情配對 →
          </div>
        </button>
      </section>

      {/* Online vs Offline Binary 2-Way High-Contrast Mode Switcher */}
      <section className="px-4 mt-5">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              if (mode === "offline") {
                setMode("all");
              } else {
                setMode("offline");
                setShowMap(true);
                if (city === "線上") setCity("all");
              }
            }}
            className={`btn-3d py-3.5 px-2.5 rounded-2xl text-xs font-black flex flex-col items-center justify-center gap-1 text-center leading-snug ${
              mode === "offline"
                ? "bg-orange-500 text-white"
                : "bg-white text-orange-600 hover:bg-orange-50"
            }`}
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span>線下實體活動快速加團</span>
          </button>
          <button
            onClick={() => {
              if (mode === "online") {
                setMode("all");
                setShowMap(true);
              } else {
                setMode("online");
                setCity("all");
                setShowMap(false);
              }
            }}
            className={`btn-3d py-3.5 px-2.5 rounded-2xl text-xs font-black flex flex-col items-center justify-center gap-1 text-center leading-snug ${
              mode === "online"
                ? "bg-violet-600 text-white"
                : "bg-white text-violet-700 hover:bg-violet-50"
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span>線上Online組隊快速加團</span>
          </button>
        </div>

        {/* Clear Active Mode Banner for BOTH Offline (Orange) and Online (Violet) */}
        {mode === "offline" && (
          <div className="mt-3 p-3.5 rounded-2xl bg-orange-500 text-white border-2 border-stone-900 shadow-sm flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-5 h-5 shrink-0" />
              <div className="text-xs leading-snug">
                <div className="font-black">📍 目前模式：線下實體活動區（橘色）</div>
                <div className="text-[11px] text-orange-100">點選台灣地圖縣市或抓「離我最近」快速找團</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMode("all")}
              className="btn-3d-sm px-3 py-1.5 rounded-xl bg-white text-stone-900 text-[11px] font-black shrink-0"
            >
              看全部
            </button>
          </div>
        )}

        {mode === "online" && (
          <div className="mt-3 p-3.5 rounded-2xl bg-violet-600 text-white border-2 border-stone-900 shadow-sm flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Globe className="w-5 h-5 shrink-0" />
              <div className="text-xs leading-snug">
                <div className="font-black">🌐 目前模式：線上組隊活動區（紫色）</div>
                <div className="text-[11px] text-violet-100">已自動收起台灣地圖，隨時隨地線上組隊！</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setMode("all");
                setShowMap(true);
              }}
              className="btn-3d-sm px-3 py-1.5 rounded-xl bg-white text-stone-900 text-[11px] font-black shrink-0"
            >
              看全部
            </button>
          </div>
        )}
      </section>

      {/* Quick Join Strip (Nearest + Starting Soon) */}
      {quickJoin.length > 0 && !onlyBookmarked && (
        <>
          <SectionDivider
            above="精靈與線上/線下切換"
            below="⚡ 快速加團區"
            accent={mode === "online" ? "violet" : mode === "offline" ? "orange" : "neutral"}
          />
          <section>
          <div className="px-4 flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-white text-stone-900 flex items-center justify-center border-2 border-stone-900">
                <Zap className="w-4 h-4 fill-orange-500 text-orange-500" />
              </div>
              <div>
                <h2 className="text-sm font-black text-stone-900 leading-none">
                  快速加團 · 馬上出發
                </h2>
                <p className="text-[11px] text-stone-500 mt-0.5 font-medium">
                  {coords ? "已依離你最近 ＋ 即將開始排序" : "活動快開始囉，抓定位找離你最近的"}
                </p>
              </div>
            </div>

            <button
              onClick={() => requestLocation(true)}
              disabled={locating}
              className="btn-3d-sm px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 bg-orange-500 text-white"
            >
              <Navigation className="w-3.5 h-3.5" />
              {locating ? "定位中..." : coords ? "已定位附近" : "離我最近"}
            </button>
          </div>

          {gpsError && (
            <p className="px-4 text-xs text-rose-700 font-bold mb-1.5">{gpsError}</p>
          )}

          <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-4 pb-1">
            {quickJoin.map((item) => {
              const cat = getCategoryDisplay(item.category, item.customCategory);
              const isOnline = item.isOnline;

              const cardInner = (
                <div
                  className={`w-60 shrink-0 p-3.5 rounded-2xl border-2 bg-white shadow-sm transition-all active:scale-[0.98] ${
                    isOnline ? "border-violet-600" : "border-orange-500"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black text-white ${
                        isOnline ? "bg-violet-600" : "bg-orange-500"
                      }`}
                    >
                      {isOnline ? "🌐 線上" : `📍 ${item.city}`}
                    </span>
                    {!item.locked && item.distanceKm !== null ? (
                      <span className="text-[10px] font-black text-orange-700 bg-orange-50 border border-orange-300 px-1.5 py-0.5 rounded-md">
                        約 {item.distanceKm} km
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-stone-600">
                        {cat.emoji} {cat.label}
                      </span>
                    )}
                  </div>

                  <div className="text-xs font-black text-stone-900 line-clamp-2 leading-snug min-h-[32px]">
                    {item.title}
                  </div>

                  {item.locked ? (
                    <div className="mt-2 flex items-center justify-between text-[11px] text-orange-700 font-black">
                      <span className="flex items-center gap-1">
                        <Lock className="w-3 h-3" /> 登入看時間地點
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <div className="mt-2 flex items-center justify-between text-[11px] text-stone-700">
                      <span className="font-black text-orange-700">
                        {formatTaiwanTime(item.startTime)}
                      </span>
                      <span className="font-black text-stone-900">
                        {item.memberCount}/{item.maxMembers} 人
                      </span>
                    </div>
                  )}
                </div>
              );

              return item.locked ? (
                <button
                  key={item.id}
                  onClick={() => setLoginModalOpen(true)}
                  className="text-left"
                >
                  {cardInner}
                </button>
              ) : (
                <Link key={item.id} href={`/squad/${item.id}`}>
                  {cardInner}
                </Link>
              );
            })}
          </div>
          </section>
        </>
      )}

      <SectionDivider
        above={quickJoin.length > 0 && !onlyBookmarked ? "快速加團區" : "精靈與線上/線下切換"}
        below="🗺️ 台灣地圖與收藏區"
        accent={mode === "online" ? "violet" : mode === "offline" ? "orange" : "neutral"}
      />

      {/* Interactive Taiwan Vector Map Toggle & Quick Action Buttons */}
      <section className="px-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setShowMap((v) => !v)}
            className={`btn-3d py-2.5 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 ${
              showMap
                ? "bg-orange-500 text-white"
                : "bg-white text-stone-900 hover:bg-stone-50"
            }`}
          >
            <MapIcon className="w-4 h-4" />
            {showMap ? "收起台灣地圖" : "展開台灣地圖"}
            {city !== "all" && (
              <span className="px-1.5 py-0.5 rounded-md bg-white text-stone-900 text-[10px]">
                {city}
              </span>
            )}
          </button>

          <button
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`btn-3d py-2.5 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 ${
              onlyBookmarked
                ? "bg-stone-900 text-white"
                : "bg-white text-stone-900 hover:bg-stone-50"
            }`}
          >
            <Bookmark className={`w-4 h-4 ${onlyBookmarked ? "fill-white" : "text-stone-900"}`} />
            我的收藏
          </button>
        </div>

        {showMap && (
          <TaiwanVectorMap
            selectedCity={city}
            cityCounts={cityCounts}
            hasGps={Boolean(coords)}
            locating={locating}
            gpsError={gpsError}
            onRequestLocation={() => requestLocation(true)}
            onSelectOnline={() => {
              setMode("online");
              setCity("all");
              setShowMap(false);
              setTimeout(() => {
                feedRef.current?.scrollIntoView({ behavior: "smooth" });
              }, 120);
            }}
            onSelectCity={(c) => {
              setCity(c);
              if (c === "線上") {
                setMode("online");
                setShowMap(false);
              } else if (c !== "all") {
                setMode("offline");
              }
            }}
          />
        )}
      </section>

      <SectionDivider
        above="台灣地圖與收藏區"
        below="🔍 關鍵字・類別・時長篩選區"
        accent={mode === "online" ? "violet" : mode === "offline" ? "orange" : "neutral"}
      />

      {/* Search, Expandable Categories, Duration, Sort, and Clear All Button */}
      <section ref={feedRef} className="px-4 space-y-3.5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜尋羽球、升旗、咖啡、甜點、逛展..."
              className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl bg-white border-2 border-stone-800 text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="選擇縣市或線上"
            className="px-3 py-2.5 rounded-2xl bg-white border-2 border-stone-800 text-xs font-black text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
          >
            <option value="all">全台灣</option>
            {TAIWAN_CITIES.map((c) => (
              <option key={c} value={c}>
                {c === "線上" ? "🌐 線上組隊" : c}
              </option>
            ))}
          </select>
        </div>

        {/* Expandable Grouped Activity Categories ("全部活動類別") */}
        <CategoryAccordionPicker
          value={category}
          initialMode={mode}
          onChange={(catId) => setCategory(catId)}
          onModeChange={(nextMode) => {
            setMode(nextMode);
            if (nextMode === "online") {
              setCity("all");
              setShowMap(false);
            }
            if (nextMode === "offline" && city === "線上") setCity("all");
          }}
          allowAll={true}
        />

        {/* Duration Filter Pills */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: "all", label: "不限時長" },
            { id: "short", label: "≤1小時" },
            { id: "medium", label: "1~3小時" },
            { id: "long", label: "3小時+" },
          ].map((d) => (
            <button
              key={d.id}
              onClick={() => setDuration(d.id as "all" | "short" | "medium" | "long")}
              className={`btn-3d-sm py-2 rounded-xl text-xs font-black ${
                duration === d.id
                  ? mode === "online"
                    ? "bg-violet-600 text-white"
                    : "bg-orange-500 text-white"
                  : "bg-white text-stone-900 hover:bg-stone-100"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Sort Selector + Clear All Filters/Sort High-Contrast Button */}
        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => {
              const v = e.target.value;
              setSort(v);
              if (v === "nearest" && !coords) {
                requestLocation(true);
              }
            }}
            aria-label="排序方式"
            className="flex-1 px-3 py-2.5 rounded-2xl bg-white border-2 border-stone-800 text-xs font-black text-stone-900"
          >
            <option value="latest">排序：最新發佈</option>
            <option value="soonest">排序：即將開始</option>
            <option value="nearest">排序：離我最近</option>
            <option value="duration_asc">排序：時長由短到長</option>
            <option value="duration_desc">排序：時長由長到短</option>
          </select>

          <button
            type="button"
            onClick={handleClearAllFilters}
            className={`btn-3d-sm px-3.5 py-2.5 rounded-2xl text-xs font-black flex items-center gap-1.5 shrink-0 ${
              hasActiveFilters
                ? "bg-stone-900 text-white"
                : "bg-white text-stone-900 hover:bg-stone-100"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            清空分類排序
          </button>
        </div>
      </section>

      {/* Guest Info Strip */}
      {!loading && !authenticated && (
        <div className="mx-4 mt-3 px-4 py-3 rounded-2xl bg-stone-900 text-white border-2 border-stone-900 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Lock className="w-4 h-4 text-orange-400 shrink-0" />
            <span>訪客模式僅見標題與分類（可直接按讚／收藏／分享）</span>
          </div>
          <button
            onClick={() => setLoginModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-black shrink-0 border border-white/30 active:scale-95"
          >
            登入解鎖
          </button>
        </div>
      )}

      <SectionDivider
        above="條件篩選與排序區"
        below={`📋 揪團活動列表（${loading ? "載入中" : `共 ${posts.length} 團`}）`}
        accent={mode === "online" ? "violet" : mode === "offline" ? "orange" : "neutral"}
      />

      {/* Feed List */}
      <section className="px-4 space-y-4 pb-20">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 rounded-3xl bg-white border-2 border-stone-200 animate-pulse space-y-3"
            >
              <div className="flex gap-2">
                <div className="h-5 w-16 bg-stone-200 rounded-full" />
                <div className="h-5 w-20 bg-stone-200 rounded-full" />
              </div>
              <div className="h-5 w-3/4 bg-stone-200 rounded-lg" />
              <div className="h-12 w-full bg-stone-100 rounded-2xl" />
            </div>
          ))
        ) : posts.length === 0 ? (
          <div className="text-center py-14 px-6 bg-white rounded-3xl border-2 border-stone-300 space-y-3">
            <div className="text-3xl">🔍</div>
            <p className="font-black text-stone-900">
              {onlyBookmarked ? "你還沒有收藏任何揪團" : "目前這個條件還沒有揪團"}
            </p>
            <p className="text-xs text-stone-600">
              你可以點擊下方清空所有條件，或自己發起第一個揪團！
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              {hasActiveFilters && (
                <button
                  onClick={handleClearAllFilters}
                  className="px-4 py-2.5 rounded-2xl bg-stone-900 text-white text-xs font-black"
                >
                  清空分類排序
                </button>
              )}
              <Link
                href="/create"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-600 text-white text-xs font-black shadow-sm"
              >
                發起開團 +1
              </Link>
            </div>
          </div>
        ) : (
          posts.map((post) => {
            const cat = getCategoryDisplay(post.category, post.customCategory);
            const isOnline = post.isOnline;

            const accentBorder = isOnline
              ? "border-l-[6px] border-l-violet-600"
              : "border-l-[6px] border-l-orange-500";

            if (post.locked) {
              return (
                <article
                  key={post.id}
                  onClick={() => setLoginModalOpen(true)}
                  className={`p-4 rounded-3xl bg-white border-2 border-stone-300 ${accentBorder} shadow-sm hover:border-stone-900 transition-all cursor-pointer`}
                >
                  <div className="flex items-center gap-1.5 flex-wrap mb-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-white ${
                        isOnline ? "bg-violet-600" : "bg-orange-500"
                      }`}
                    >
                      {isOnline ? <Globe className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                      {isOnline ? "線上組隊" : `實體 · ${post.city}`}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black border ${cat.badgeClass}`}
                    >
                      {cat.emoji} {cat.label}
                    </span>
                  </div>

                  <h2 className="text-base font-black text-stone-900 leading-snug">
                    {post.title}
                  </h2>

                  {/* Locked Details Area */}
                  <div className="mt-3 p-3 rounded-2xl bg-stone-100 border-2 border-dashed border-stone-400 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-stone-700">
                      <Lock className="w-4 h-4 text-orange-600 shrink-0" />
                      <span>發文者、時間、地點與內容已隱藏</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-stone-900 text-white text-xs font-black shrink-0 flex items-center">
                      登入解鎖 <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  {/* Guest-accessible Like / Bookmark / Share */}
                  <div className="mt-3 pt-2.5 border-t border-stone-200 flex items-center justify-between gap-2">
                    <ReactionBar
                      postId={post.id}
                      title={post.title}
                      initialLikeCount={post.likeCount}
                      initialBookmarkCount={post.bookmarkCount}
                      initialLiked={post.isLiked}
                      initialBookmarked={post.isBookmarked}
                      compact
                    />
                    <span className="text-[11px] font-bold text-stone-500">訪客可先讚/收藏</span>
                  </div>
                </article>
              );
            }

            const isFull = post.status === "FULL" || post.memberCount >= post.maxMembers;
            const isClosed = post.status === "CLOSED";

            return (
              <Link
                key={post.id}
                href={`/squad/${post.id}`}
                className={`block p-4 rounded-3xl bg-white border-2 border-stone-300 ${accentBorder} shadow-sm hover:border-stone-900 transition-all`}
              >
                {/* Badges Row */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-white ${
                        isOnline ? "bg-violet-600" : "bg-orange-500"
                      }`}
                    >
                      {isOnline ? <Globe className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                      {isOnline
                        ? "線上組隊"
                        : `實體 · ${post.city}${post.district ? ` ${post.district}` : ""}`}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black border ${cat.badgeClass}`}
                    >
                      {cat.emoji} {cat.label}
                    </span>
                  </div>

                  {post.isJoined ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-stone-900 text-white text-[11px] font-black shrink-0">
                      {post.isHost ? "我是主揪" : "已 +1"}
                    </span>
                  ) : isClosed ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-700 text-[11px] font-black shrink-0">
                      已結團
                    </span>
                  ) : isFull ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-800 text-[11px] font-black shrink-0">
                      已額滿
                    </span>
                  ) : (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black shrink-0 border ${
                        isOnline
                          ? "bg-violet-50 text-violet-700 border-violet-300"
                          : "bg-orange-50 text-orange-700 border-orange-300"
                      }`}
                    >
                      招募中
                    </span>
                  )}
                </div>

                {/* Title & Snippet */}
                <h2 className="text-base font-black text-stone-900 leading-snug">
                  {post.title}
                </h2>
                <p className="text-xs text-stone-700 mt-1.5 line-clamp-2 leading-relaxed font-medium">
                  {post.description}
                </p>

                {/* Two-Stage Timing + Location */}
                <div className="mt-3 flex flex-col gap-1.5 text-xs text-stone-700 bg-white rounded-2xl p-3 border border-stone-200">
                  {post.recruitEndTime && (
                    <div className="flex items-center gap-2 text-[11px] text-stone-600 font-bold">
                      <CalendarClock className={`w-3.5 h-3.5 shrink-0 ${isOnline ? "text-violet-600" : "text-orange-500"}`} />
                      <span>徵求至 {formatTaiwanTime(post.recruitEndTime)} 截止</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Clock className={`w-3.5 h-3.5 shrink-0 ${isOnline ? "text-violet-600" : "text-orange-500"}`} />
                    <span className="font-black text-stone-900">
                      {formatTaiwanTime(post.startTime)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-stone-50 border border-stone-300 text-[11px] font-black text-stone-800">
                      <Timer className={`w-3 h-3 ${isOnline ? "text-violet-600" : "text-orange-500"}`} />
                      {formatDuration(post.durationMinutes)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {isOnline ? (
                        <Globe className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      )}
                      <span className="truncate font-bold">{post.locationDetail}</span>
                    </div>
                    {post.distanceKm !== null && (
                      <span className="text-[11px] font-black text-orange-700 bg-orange-50 border border-orange-300 px-2 py-0.5 rounded-full shrink-0">
                        距 {post.distanceKm} km
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer: Author + ReactionBar + Stats */}
                <div className="mt-3 pt-2.5 border-t border-stone-200 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar
                      displayName={post.author.displayName}
                      image={post.author.image}
                      avatarColor={post.author.avatarColor}
                      isAnonymous={post.author.isAnonymous}
                      size="sm"
                    />
                    <span className="text-xs font-black text-stone-800 truncate max-w-[105px]">
                      {post.author.displayName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <ReactionBar
                      postId={post.id}
                      title={post.title}
                      initialLikeCount={post.likeCount}
                      initialBookmarkCount={post.bookmarkCount}
                      initialLiked={post.isLiked}
                      initialBookmarked={post.isBookmarked}
                      compact
                    />
                    <span className="inline-flex items-center gap-1 text-xs font-black text-stone-900">
                      <Users className="w-3.5 h-3.5 text-orange-600" />
                      {post.memberCount}/{post.maxMembers}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-stone-600">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {post.commentCount}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </section>

      {/* Floating High-Contrast Back to Top & Refresh Button */}
      <div className="fixed bottom-24 right-4 sm:right-[max(1rem,calc(50%-240px))] z-30">
        <button
          type="button"
          onClick={handleBackToTopAndRefresh}
          className="btn-3d px-4 py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white font-black text-xs flex items-center gap-1.5"
          aria-label="回到頂部並刷新頁面"
        >
          {refreshing ? (
            <RefreshCw className="w-4 h-4 animate-spin text-orange-400" />
          ) : (
            <ArrowUp className="w-4 h-4 text-orange-400" />
          )}
          回頂部刷新
        </button>
      </div>

      <SquadWizardModal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onApplyFindFilters={handleWizardApply}
      />

      <LoginPromptModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />
    </main>
  );
}
