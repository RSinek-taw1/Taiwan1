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
} from "lucide-react";
import {
  CATEGORY_MAP,
  formatDuration,
  SQUAD_CATEGORIES,
  TAIWAN_CITIES,
} from "@/lib/constants";
import { getOrCreateGuestId } from "@/lib/guestId";
import { Avatar } from "@/components/Avatar";
import { LoginPromptModal } from "@/components/LoginPromptModal";
import { PwaInstallBanner } from "@/components/PwaInstallBanner";
import { TaiwanVectorMap } from "@/components/TaiwanVectorMap";
import { SquadWizardModal, type WizardFilterResult } from "@/components/SquadWizardModal";
import { ReactionBar } from "@/components/ReactionBar";

interface GuestPost {
  id: string;
  locked: true;
  title: string;
  category: string;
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
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/70 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 text-white font-black text-xs tracking-tight shadow-xs">
                Taiwan+1
              </span>
              <h1 className="text-base font-black text-stone-900 tracking-tight">
                全台灣組隊搜尋器
              </h1>
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5 font-medium">
              全台揪團組隊隨時隨地+1 · 永久免費使用
            </p>
          </div>

          {user ? (
            <Link
              href="/profile"
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200/80 transition-colors"
            >
              <Avatar
                displayName={user.displayName}
                image={user.image}
                avatarColor={user.avatarColor}
                isAnonymous={user.isAnonymous}
                size="sm"
              />
              <span className="text-xs font-bold text-stone-700 max-w-[72px] truncate">
                {user.isAnonymous ? "匿名中" : user.displayName}
              </span>
            </Link>
          ) : (
            <button
              onClick={() => setLoginModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              登入 / +1
            </button>
          )}
        </div>
      </header>

      <PwaInstallBanner />

      {/* Warm Mission Banner */}
      <section className="mx-4 mt-3 p-3.5 rounded-3xl bg-gradient-to-br from-orange-50 via-rose-50/70 to-amber-50 border border-orange-200/60">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-orange-600 text-xs font-black">
            <Sparkles className="w-3.5 h-3.5" />
            <span>沒有人應該一個人，一起終結孤單！</span>
          </div>
          <button
            onClick={() => setWizardOpen(true)}
            className="px-2.5 py-1 rounded-full bg-white text-orange-600 border border-orange-200 text-[11px] font-black shadow-xs active:scale-95"
          >
            ✨ 精靈幫我選
          </button>
        </div>
        <p className="text-[11px] text-stone-600 leading-relaxed mt-1">
          任何空出的時間，都能找到志同道合的夥伴——慢跑、羽球、讀書、喝咖啡、探店、爬山，或線上打遊戲看直播！
        </p>
      </section>

      {/* Online vs Offline High-Contrast Mode Switcher */}
      <section className="px-4 mt-3.5">
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-stone-200/70">
          <button
            onClick={() => {
              setMode("all");
              if (city === "線上") setCity("all");
            }}
            className={`py-2.5 rounded-xl text-xs font-black transition-all ${
              mode === "all"
                ? "bg-stone-900 text-white shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            ✨ 全部活動
          </button>
          <button
            onClick={() => {
              setMode("offline");
              if (city === "線上") setCity("all");
            }}
            className={`py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 ${
              mode === "offline"
                ? "bg-orange-500 text-white shadow-sm shadow-orange-500/30"
                : "text-orange-700 bg-orange-50/70 hover:bg-orange-100/70"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            線下實體
          </button>
          <button
            onClick={() => {
              setMode("online");
              setCity("all");
            }}
            className={`py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 ${
              mode === "online"
                ? "bg-violet-600 text-white shadow-sm shadow-violet-600/30"
                : "text-violet-700 bg-violet-50/70 hover:bg-violet-100/70"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            線上組隊
          </button>
        </div>
      </section>

      {/* Quick Join Strip (Nearest + Starting Soon) */}
      {quickJoin.length > 0 && !onlyBookmarked && (
        <section className="mt-4">
          <div className="px-4 flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 fill-amber-500" />
              </div>
              <div>
                <h2 className="text-sm font-black text-stone-900 leading-none">
                  快速加團 · 馬上出發
                </h2>
                <p className="text-[10px] text-stone-500 mt-0.5">
                  {coords ? "已依離你最近 ＋ 即將開始排序" : "活動快開始囉，開啟定位找離你最近的"}
                </p>
              </div>
            </div>

            <button
              onClick={() => requestLocation(true)}
              disabled={locating}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95 ${
                coords
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-orange-500 text-white shadow-xs"
              }`}
            >
              <Navigation className="w-3 h-3" />
              {locating ? "定位中..." : coords ? "已定位附近" : "離我最近"}
            </button>
          </div>

          {gpsError && (
            <p className="px-4 text-[11px] text-rose-600 font-medium mb-1.5">{gpsError}</p>
          )}

          <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-4 pb-1">
            {quickJoin.map((item) => {
              const cat = CATEGORY_MAP[item.category] || CATEGORY_MAP.other;
              const isOnline = item.isOnline;

              const cardInner = (
                <div
                  className={`w-60 shrink-0 p-3.5 rounded-2xl border-2 shadow-xs transition-all active:scale-[0.98] ${
                    isOnline
                      ? "bg-violet-50/40 border-violet-200/80"
                      : "bg-orange-50/40 border-orange-200/80"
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
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                        約 {item.distanceKm} km
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-stone-500">
                        {cat.emoji} {cat.label}
                      </span>
                    )}
                  </div>

                  <div className="text-xs font-black text-stone-900 line-clamp-2 leading-snug min-h-[32px]">
                    {item.title}
                  </div>

                  {item.locked ? (
                    <div className="mt-2 flex items-center justify-between text-[11px] text-orange-600 font-bold">
                      <span className="flex items-center gap-1">
                        <Lock className="w-3 h-3" /> 登入看時間地點
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <div className="mt-2 flex items-center justify-between text-[11px] text-stone-600">
                      <span className="font-bold text-orange-600">
                        {formatTaiwanTime(item.startTime)}
                      </span>
                      <span className="font-bold text-stone-700">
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
      )}

      {/* Interactive Taiwan Vector Map Toggle & Canvas */}
      <section className="px-4 mt-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setShowMap((v) => !v)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 border transition-all ${
              showMap
                ? "bg-sky-50 text-sky-800 border-sky-200"
                : "bg-white text-stone-700 border-stone-200"
            }`}
          >
            <MapIcon className="w-4 h-4 text-sky-600" />
            {showMap ? "收起台灣互動地圖" : "展開台灣互動地圖"}
            {city !== "all" && (
              <span className="ml-1 px-1.5 py-0.5 rounded-md bg-orange-500 text-white text-[10px]">
                {city}
              </span>
            )}
          </button>

          <button
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 border transition-all ${
              onlyBookmarked
                ? "bg-amber-100 text-amber-800 border-amber-300"
                : "bg-white text-stone-700 border-stone-200"
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${onlyBookmarked ? "fill-amber-600" : ""}`} />
            我的收藏
          </button>
        </div>

        {showMap && (
          <TaiwanVectorMap
            selectedCity={city}
            cityCounts={cityCounts}
            onSelectCity={(c) => {
              setCity(c);
              if (c === "線上") setMode("online");
              else if (c !== "all") setMode("offline");
            }}
          />
        )}
      </section>

      {/* Search, City Dropdown, Duration Filter & Sort */}
      <section ref={feedRef} className="px-4 mt-4 space-y-2.5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜尋羽球、元旦升旗、拉麵、讀書、遊戲..."
              className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl bg-white border border-stone-200 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400/60"
            />
          </div>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="選擇縣市或線上"
            className="px-3 py-2.5 rounded-2xl bg-white border border-stone-200 text-xs font-bold text-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-400/60"
          >
            <option value="all">全台灣</option>
            {TAIWAN_CITIES.map((c) => (
              <option key={c} value={c}>
                {c === "線上" ? "🌐 線上組隊" : c}
              </option>
            ))}
          </select>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
          <button
            onClick={() => setCategory("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 border transition-all ${
              category === "all"
                ? "bg-stone-900 text-white border-stone-900"
                : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
            }`}
          >
            全部主題
          </button>
          {SQUAD_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition-all flex items-center gap-1 ${
                category === cat.id
                  ? "bg-orange-500 text-white border-orange-500 shadow-xs"
                  : "bg-white text-stone-600 border-stone-200 hover:border-stone-300"
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Duration Filter + Sort Row */}
        <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: "all", label: "不限時長" },
              { id: "short", label: "≤1小時" },
              { id: "medium", label: "1~3小時" },
              { id: "long", label: "3小時+" },
            ].map((d) => (
              <button
                key={d.id}
                onClick={() => setDuration(d.id as "all" | "short" | "medium" | "long")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 transition-colors ${
                  duration === d.id
                    ? "bg-orange-100 text-orange-700"
                    : "bg-white border border-stone-200 text-stone-500"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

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
            className="px-2.5 py-1 rounded-xl bg-white border border-stone-200 text-[11px] font-bold text-stone-700"
          >
            <option value="latest">排序：最新發佈</option>
            <option value="soonest">排序：即將開始</option>
            <option value="nearest">排序：離我最近</option>
            <option value="duration_asc">排序：時長由短到長</option>
            <option value="duration_desc">排序：時長由長到短</option>
          </select>
        </div>
      </section>

      {/* Guest Info Strip */}
      {!loading && !authenticated && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-2xl bg-stone-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <Lock className="w-4 h-4 text-orange-400 shrink-0" />
            <span>訪客模式僅見標題與分類（可直接按讚／收藏／分享）</span>
          </div>
          <button
            onClick={() => setLoginModalOpen(true)}
            className="px-3 py-1 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold shrink-0"
          >
            登入解鎖
          </button>
        </div>
      )}

      {/* Feed List */}
      <section className="px-4 mt-4 space-y-3 pb-16">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 rounded-3xl bg-white border border-stone-200/70 animate-pulse space-y-3"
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
          <div className="text-center py-14 px-6 bg-white rounded-3xl border border-stone-200/70">
            <div className="text-3xl mb-2">🔍</div>
            <p className="font-bold text-stone-800">
              {onlyBookmarked ? "你還沒有收藏任何揪團" : "目前這個條件還沒有揪團"}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              不如你來當第一個主揪，或是點右下角「找團精靈」重新篩選！
            </p>
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 mt-4 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-sm font-bold shadow-sm"
            >
              立即發起揪團 +1
            </Link>
          </div>
        ) : (
          posts.map((post) => {
            const cat = CATEGORY_MAP[post.category] || CATEGORY_MAP.other;
            const isOnline = post.isOnline;

            // Color-coded border accent: Orange for Offline, Violet for Online
            const accentBorder = isOnline
              ? "border-l-4 border-l-violet-500"
              : "border-l-4 border-l-orange-500";

            if (post.locked) {
              return (
                <article
                  key={post.id}
                  onClick={() => setLoginModalOpen(true)}
                  className={`p-4 rounded-3xl bg-white border border-stone-200/80 ${accentBorder} shadow-xs hover:border-orange-300 transition-all cursor-pointer`}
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
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cat.badgeClass}`}
                    >
                      {cat.emoji} {cat.label}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-stone-900 leading-snug">
                    {post.title}
                  </h2>

                  {/* Locked Details Area */}
                  <div className="mt-3 p-3 rounded-2xl bg-stone-50 border border-dashed border-stone-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <Lock className="w-4 h-4 text-orange-500 shrink-0" />
                      <span>發文者、時間、詳細地點與活動內容已隱藏</span>
                    </div>
                    <span className="text-xs font-bold text-orange-600 shrink-0 flex items-center">
                      登入解鎖 <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  {/* Guest-accessible Like / Bookmark / Share */}
                  <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between">
                    <ReactionBar
                      postId={post.id}
                      title={post.title}
                      initialLikeCount={post.likeCount}
                      initialBookmarkCount={post.bookmarkCount}
                      initialLiked={post.isLiked}
                      initialBookmarked={post.isBookmarked}
                      compact
                    />
                    <span className="text-[11px] text-stone-400">可先按讚收藏再登入</span>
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
                className={`block p-4 rounded-3xl bg-white border border-stone-200/80 ${accentBorder} shadow-xs hover:border-orange-300 transition-all`}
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
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${cat.badgeClass}`}
                    >
                      {cat.emoji} {cat.label}
                    </span>
                  </div>

                  {post.isJoined ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold shrink-0">
                      {post.isHost ? "我是主揪" : "已 +1"}
                    </span>
                  ) : isClosed ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[11px] font-bold shrink-0">
                      已結團
                    </span>
                  ) : isFull ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[11px] font-bold shrink-0">
                      已額滿
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-600 text-[11px] font-bold shrink-0">
                      招募中
                    </span>
                  )}
                </div>

                {/* Title & Snippet */}
                <h2 className="text-base font-bold text-stone-900 leading-snug">
                  {post.title}
                </h2>
                <p className="text-xs text-stone-600 mt-1.5 line-clamp-2 leading-relaxed">
                  {post.description}
                </p>

                {/* Two-Stage Timing + Location */}
                <div className="mt-3 flex flex-col gap-1.5 text-xs text-stone-600 bg-stone-50/90 rounded-2xl p-3">
                  {post.recruitEndTime && (
                    <div className="flex items-center gap-2 text-[11px] text-amber-700 font-bold">
                      <CalendarClock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>徵求至 {formatTaiwanTime(post.recruitEndTime)} 截止</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Clock className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    <span className="font-black text-stone-900">
                      {formatTaiwanTime(post.startTime)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-white border border-stone-200 text-[11px] font-bold text-stone-700">
                      <Timer className="w-3 h-3 text-orange-500" />
                      {formatDuration(post.durationMinutes)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {isOnline ? (
                        <Globe className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      )}
                      <span className="truncate">{post.locationDetail}</span>
                    </div>
                    {post.distanceKm !== null && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
                        距 {post.distanceKm} km
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer: Author + ReactionBar + Stats */}
                <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar
                      displayName={post.author.displayName}
                      image={post.author.image}
                      avatarColor={post.author.avatarColor}
                      isAnonymous={post.author.isAnonymous}
                      size="sm"
                    />
                    <span className="text-xs font-bold text-stone-700 truncate max-w-[110px]">
                      {post.author.displayName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <ReactionBar
                      postId={post.id}
                      title={post.title}
                      initialLikeCount={post.likeCount}
                      initialBookmarkCount={post.bookmarkCount}
                      initialLiked={post.isLiked}
                      initialBookmarked={post.isBookmarked}
                      compact
                    />
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-stone-700">
                      <Users className="w-3.5 h-3.5 text-orange-500" />
                      {post.memberCount}/{post.maxMembers}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs text-stone-400">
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

      {/* Floating Genie Wizard Button */}
      <div className="fixed bottom-24 right-4 sm:right-[max(1rem,calc(50%-240px))] z-30">
        <button
          onClick={() => setWizardOpen(true)}
          className="px-4 py-3 rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-violet-600 text-white font-black text-xs shadow-xl shadow-orange-500/30 flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-transform"
        >
          <Sparkles className="w-4 h-4" />
          找團精靈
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
