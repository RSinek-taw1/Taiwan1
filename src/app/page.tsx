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
  Map as MapIcon,
  CalendarClock,
  Timer,
  Bookmark,
  RotateCcw,
  ArrowUp,
  RefreshCw,
  Share2,
  Check,
} from "lucide-react";
import {
  formatDuration,
  getCategoryDisplay,
} from "@/lib/constants";
import { getOrCreateGuestId } from "@/lib/guestId";
import { Avatar } from "@/components/Avatar";
import { LoginPromptModal } from "@/components/LoginPromptModal";
import { PwaInstallBanner } from "@/components/PwaInstallBanner";
import { TaiwanVectorMap } from "@/components/TaiwanVectorMap";
import { SquadWizardModal, type WizardFilterResult } from "@/components/SquadWizardModal";
import { ReactionBar } from "@/components/ReactionBar";
import { CategoryAccordionPicker } from "@/components/CategoryAccordionPicker";
import { DurationAccordionPicker, type DurationFilterValue } from "@/components/DurationAccordionPicker";
import { SectionDivider } from "@/components/SectionDivider";
import { AdBanner } from "@/components/AdBanner";
import { SiteFooter } from "@/components/SiteFooter";

interface GuestPost {
  id: string;
  locked: true;
  title: string;
  category: string;
  customCategory?: string;
  isPoliticalOrReligious?: boolean;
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
  isPoliticalOrReligious?: boolean;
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
  costType?: string;
  vibeTags?: string;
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
  const [cityCounts, setCityCounts] = useState<Record<string, number>>({});
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [siteSharedCopied, setSiteSharedCopied] = useState(false);

  // Filters
  const [mode, setMode] = useState<"all" | "offline" | "online">("all");
  const [city, setCity] = useState("all");
  const [category, setCategory] = useState("all");
  const [duration, setDuration] = useState<DurationFilterValue>("all");
  const [sort, setSort] = useState<string>("latest");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [hideSensitive, setHideSensitive] = useState(false);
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
  const mapRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLElement | null>(null);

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
        // Jump straight to the activity list so the nearest results are visible right away
        setTimeout(() => {
          listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 400);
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
      if (hideSensitive) params.set("hideSensitive", "true");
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
      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [mode, city, category, duration, sort, onlyBookmarked, hideSensitive, query, coords]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHideSensitive(localStorage.getItem("tw1_hide_sensitive") === "1");
    }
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

  async function handleShareSite() {
    const url = typeof window !== "undefined" ? window.location.origin : "https://taiwan1.date";
    const text = `Hello! 我發現這個"台灣人揪團組隊交友萬用搜尋器" 可以隨時揪人耶，一起來用用看吧!!`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "台灣人揪團組隊交友萬用搜尋器 | Taiwan+1",
          text,
          url,
        });
        return;
      } catch {
        // user cancelled native share
      }
    }

    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setSiteSharedCopied(true);
      setTimeout(() => setSiteSharedCopied(false), 2200);
    } catch {
      // ignore clipboard fallback error
    }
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
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-stone-900/10 px-4 py-2.5 space-y-2">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/creator"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden shrink-0 border-2 border-stone-300 shadow-sm hover:scale-105 active:scale-95 transition-transform bg-white"
            title="點我看站長卡皮88 / 私信站長"
            aria-label="Taiwan+1 Logo（前往站長卡皮88專屬頁）"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/logo.png"
              alt="Taiwan+1 Logo"
              className="w-full h-full object-cover"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-[15px] sm:text-base font-black text-stone-900 tracking-tight leading-snug">
              台灣人揪團組隊交友萬用搜尋器
            </h1>
            <p className="text-[11px] text-stone-600 mt-0.5 font-bold leading-snug">
              全台灣24小時365天隨時隨地找伴+1，支持永久免費使用
            </p>
          </div>
        </div>

        {/* Top Bar Quick Actions: Refresh, Share Site, Bookmarks, Login/Profile */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={handleBackToTopAndRefresh}
              className="btn-3d-sm px-2.5 py-1.5 rounded-full bg-white text-stone-800 hover:bg-stone-50 text-xs font-black flex items-center gap-1"
              aria-label="刷新網頁"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-orange-500 ${refreshing ? "animate-spin" : ""}`} />
              <span>刷新</span>
            </button>

            <button
              type="button"
              onClick={handleShareSite}
              className={`btn-3d-sm px-2.5 py-1.5 rounded-full text-xs font-black flex items-center gap-1 ${
                siteSharedCopied
                  ? "bg-orange-400 text-stone-950"
                  : "bg-white text-stone-800 hover:bg-stone-50"
              }`}
              aria-label="分享網站"
            >
              {siteSharedCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>已複製</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-violet-600" />
                  <span>分享網站</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setOnlyBookmarked((v) => {
                  const next = !v;
                  if (next) {
                    setTimeout(() => feedRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
                  }
                  return next;
                });
              }}
              className={`btn-3d-sm px-2.5 py-1.5 rounded-full text-xs font-black flex items-center gap-1 ${
                onlyBookmarked
                  ? "bg-orange-400 text-stone-950"
                  : "bg-white text-stone-800 hover:bg-stone-50"
              }`}
              aria-label="我的收藏"
            >
              <Bookmark className={`w-3.5 h-3.5 ${onlyBookmarked ? "fill-stone-950" : ""}`} />
              <span>收藏</span>
            </button>
          </div>

          <div className="shrink-0">
            {user ? (
              <Link
                href="/profile"
                className="flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white border-2 border-stone-300 shadow-xs hover:bg-stone-50 transition-colors active:scale-95"
              >
                <Avatar
                  displayName={user.displayName}
                  image={user.image}
                  avatarColor={user.avatarColor}
                  isAnonymous={user.isAnonymous}
                  size="sm"
                />
                <span className="text-xs font-black text-stone-800 max-w-[64px] truncate">
                  {user.isAnonymous ? "匿名" : user.displayName}
                </span>
              </Link>
            ) : (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="btn-3d-sm flex items-center gap-1 px-3 py-1.5 rounded-full bg-orange-400 hover:bg-orange-500 text-stone-950 text-xs font-black"
              >
                <LogIn className="w-3.5 h-3.5" />
                登入
              </button>
            )}
          </div>
        </div>
      </header>

      <PwaInstallBanner />

      {/* Clean White Mission Banner + Live Squad Counter */}
      <section className="mx-4 mt-3 p-3.5 rounded-3xl bg-white border-2 border-stone-200">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-stone-900 text-xs font-black">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            <span>隨時隨地30秒找到同伴，一起終結孤單！</span>
          </div>
          {Object.keys(cityCounts).length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[10px] font-black">
              🔥 全台 {Object.values(cityCounts).reduce((a, b) => a + b, 0)} 團招募中
            </span>
          )}
        </div>
        <p className="text-xs text-stone-600 leading-relaxed mt-1 font-medium">
          全台灣人任何空出的時間，都可以找到剛好有空的夥伴——戶外運動、重訓慢跑、逛展探店、喝咖啡閱讀，甚至線上組隊打遊戲看直播！
        </p>
      </section>

      {/* 2 + 1 Entry: [Offline Orange | Online Violet] on top, Wizard Gradient full-width below */}
      <section className="px-4 mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {/* Top-left: Offline Physical Squads (Orange) */}
          <button
            type="button"
            onClick={() => {
              if (mode === "offline") {
                setMode("all");
              } else {
                setMode("offline");
                setShowMap(true);
                if (city === "線上") setCity("all");
                setTimeout(() => {
                  mapRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 150);
              }
            }}
            className={`btn-3d py-5 px-3 rounded-3xl bg-orange-400 hover:bg-orange-500 text-stone-950 flex flex-col items-center justify-center text-center gap-2 ${
              mode === "offline" ? "ring-4 ring-orange-200" : ""
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-white/60 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-stone-950" />
            </div>
            <div className="text-sm font-black leading-snug">
              我要找實體活動
              <br />
              揪團+1
            </div>
          </button>

          {/* Top-right: Online Squads (Violet) */}
          <button
            type="button"
            onClick={() => {
              if (mode === "online") {
                setMode("all");
                setShowMap(true);
              } else {
                setMode("online");
                setCity("all");
                setShowMap(false);
                setTimeout(() => {
                  feedRef.current?.scrollIntoView({ behavior: "smooth" });
                }, 120);
              }
            }}
            className={`btn-3d py-5 px-3 rounded-3xl bg-violet-400 hover:bg-violet-500 text-stone-950 flex flex-col items-center justify-center text-center gap-2 ${
              mode === "online" ? "ring-4 ring-violet-200" : ""
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-white/60 flex items-center justify-center">
              <Globe className="w-6 h-6 text-stone-950" />
            </div>
            <div className="text-sm font-black leading-snug">
              我要找線上online
              <br />
              組隊+1
            </div>
          </button>
        </div>

        {/* Bottom: Lazy Wizard (Orange-to-Violet Gradient, full width) */}
        <button
          type="button"
          onClick={() => setWizardOpen(true)}
          className="btn-3d-lg w-full py-4 px-5 rounded-3xl bg-gradient-to-r from-orange-400 via-rose-300 to-violet-400 text-stone-950 hover:brightness-105 flex items-center justify-center gap-2.5 text-center"
        >
          <Sparkles className="w-6 h-6 fill-stone-950 text-stone-950 shrink-0" />
          <span className="text-base font-black">我是懶人，請精靈幫我選！</span>
          <Sparkles className="w-6 h-6 fill-stone-950 text-stone-950 shrink-0" />
        </button>
      </section>

      {/* Active Mode Banner for Online (Violet) only; offline jumps straight to the map */}
      {mode === "online" && (
        <section className="px-4 mt-4">
          {mode === "online" && (
            <div className="p-3.5 rounded-2xl bg-violet-400 text-stone-950 border-2 border-stone-900 shadow-sm flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Globe className="w-5 h-5 shrink-0" />
                <div className="text-xs leading-snug">
                  <div className="font-black">🌐 目前模式：線上組隊活動區（紫色）</div>
                  <div className="text-[11px] text-stone-900 font-bold">已自動收起台灣地圖，隨時隨地線上組隊！</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode("all");
                  setShowMap(true);
                }}
                className="btn-3d-sm px-3 py-1.5 rounded-xl bg-white text-stone-800 text-[11px] font-black shrink-0"
              >
                看全部
              </button>
            </div>
          )}
        </section>
      )}

      <SectionDivider />

      {/* Interactive Taiwan Vector Map Toggle & Canvas */}
      <section ref={mapRef} className="px-4 space-y-3 scroll-mt-20">
        <button
          onClick={() => setShowMap((v) => !v)}
          className={`btn-3d w-full py-3 px-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 ${
            showMap
              ? "bg-orange-400 text-stone-950"
              : "bg-white text-stone-900 hover:bg-stone-50"
          }`}
        >
          <MapIcon className="w-4 h-4" />
          {showMap ? "收起台灣互動地圖" : "展開台灣互動地圖"}
          {city !== "all" && (
            <span className="px-2 py-0.5 rounded-md bg-white text-stone-900 text-xs">
              {city}
            </span>
          )}
        </button>

        {showMap && (
          <TaiwanVectorMap
            selectedCity={city}
            cityCounts={cityCounts}
            hasGps={Boolean(coords)}
            locating={locating}
            gpsError={gpsError}
            onRequestLocation={() => requestLocation(true)}
            onSelectCity={(c) => {
              setCity(c);
              if (c === "線上") {
                setMode("online");
                setShowMap(false);
              } else if (c !== "all") {
                setMode("offline");
                setTimeout(() => {
                  listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 220);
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
              placeholder="搜尋活動關鍵字　例如：咖啡、羽球、逛展、電影"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl bg-white border-2 border-stone-300 text-sm font-medium text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-orange-400"
            />
          </div>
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

        {/* Expandable Duration Filter ("依活動時長篩選") */}
        <DurationAccordionPicker
          value={duration}
          onChange={(d) => setDuration(d)}
          theme={mode === "online" ? "violet" : "orange"}
        />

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
            className="flex-1 px-3 py-2.5 rounded-2xl bg-white border-2 border-stone-300 text-xs font-black text-stone-800"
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
                ? "bg-orange-100 text-orange-800"
                : "bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            清空分類排序
          </button>
        </div>

        {/* Hide Politics / Religion Preference Toggle */}
        <label className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 cursor-pointer select-none">
          <span className="text-xs font-bold text-stone-700">
            🙈 隱藏「政治／宗教」類活動（立場與站方無關）
          </span>
          <input
            type="checkbox"
            checked={hideSensitive}
            onChange={(e) => {
              const checked = e.target.checked;
              setHideSensitive(checked);
              if (typeof window !== "undefined") {
                localStorage.setItem("tw1_hide_sensitive", checked ? "1" : "0");
              }
            }}
            className="w-4 h-4 accent-orange-500 shrink-0"
          />
        </label>
      </section>

      {/* Warm Airy Guest Info Strip */}
      {!loading && !authenticated && (
        <div className="mx-4 mt-3 px-4 py-3 rounded-2xl bg-stone-100 text-stone-700 border-2 border-stone-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Lock className="w-4 h-4 text-orange-500 shrink-0" />
            <span>訪客模式僅見標題與分類（可直接按讚／收藏／分享）</span>
          </div>
          <button
            onClick={() => setLoginModalOpen(true)}
            className="btn-3d-sm px-3.5 py-1.5 rounded-xl bg-orange-400 text-stone-950 text-xs font-black shrink-0"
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
      <section ref={listRef} className="px-4 space-y-4 pb-20 scroll-mt-20">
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
            <div className="flex items-center justify-center gap-2.5 pt-1">
              {hasActiveFilters && (
                <button
                  onClick={handleClearAllFilters}
                  className="btn-3d-sm px-4 py-2.5 rounded-2xl bg-white text-stone-800 text-xs font-black"
                >
                  清空分類排序
                </button>
              )}
              <Link
                href="/create"
                className={`btn-3d-sm inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl text-stone-950 text-xs font-black ${
                  mode === "online" ? "bg-violet-400" : "bg-orange-400"
                }`}
              >
                發起開團 +1
              </Link>
            </div>
          </div>
        ) : (
          <>
            {posts.map((post, idx) => {
            const cat = getCategoryDisplay(post.category, post.customCategory);
            const isOnline = post.isOnline;

            const accentBorder = isOnline
              ? "border-l-[6px] border-l-violet-600"
              : "border-l-[6px] border-l-orange-500";

            if (post.locked) {
              return (
                <div key={post.id} className="space-y-4">
                <article
                  onClick={() => setLoginModalOpen(true)}
                  className={`p-4 rounded-3xl bg-white border-2 border-stone-300 ${accentBorder} shadow-sm hover:border-stone-900 transition-all cursor-pointer`}
                >
                  <div className="flex items-center gap-1.5 flex-wrap mb-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-stone-950 ${
                        isOnline ? "bg-violet-300" : "bg-orange-300"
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
                    {post.isPoliticalOrReligious && (
                      <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 border border-stone-200 text-[10px] font-bold">
                        立場與站方無關
                      </span>
                    )}
                  </div>

                  <h2 className="text-base font-black text-stone-900 leading-snug">
                    {post.title}
                  </h2>

                  {/* Locked Details Area */}
                  <div className="mt-3 p-3 rounded-2xl bg-stone-50 border-2 border-dashed border-stone-300 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-stone-600">
                      <Lock className={`w-4 h-4 shrink-0 ${isOnline ? "text-violet-600" : "text-orange-500"}`} />
                      <span>發文者、時間、地點與活動內容已隱藏</span>
                    </div>
                    <div
                      className={`btn-3d-sm w-full py-2.5 px-3 rounded-xl text-stone-950 text-xs font-black flex items-center justify-center gap-1 ${
                        isOnline ? "bg-violet-400" : "bg-orange-400"
                      }`}
                    >
                      <span>登入後看內容、自由報名+1、追蹤主揪</span>
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    </div>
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
                {idx === 2 && (
                  <AdBanner
                    slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FEED}
                    label="首頁列表廣告版位（支持 Taiwan+1 永久免費使用）"
                  />
                )}
                </div>
              );
            }

            const isFull = post.status === "FULL" || post.memberCount >= post.maxMembers;
            const isClosed = post.status === "CLOSED";

            return (
              <div key={post.id} className="space-y-4">
              <Link
                href={`/squad/${post.id}`}
                className={`block p-4 rounded-3xl bg-white border-2 border-stone-300 ${accentBorder} shadow-sm hover:border-stone-900 transition-all`}
              >
                {/* Badges Row */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black text-stone-950 ${
                        isOnline ? "bg-violet-300" : "bg-orange-300"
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
                  ) : post.maxMembers - post.memberCount === 1 ? (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black shrink-0 text-stone-950 ${
                        isOnline ? "bg-violet-300" : "bg-orange-300"
                      }`}
                    >
                      🔥 最後 1 位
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
                {(post.costType || post.vibeTags) && (
                  <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                    {post.costType && (
                      <span className="px-2 py-0.5 rounded-lg bg-stone-100 text-stone-700 text-[10px] font-black">
                        💰 {post.costType}
                      </span>
                    )}
                    {(post.vibeTags || "")
                      .split(",")
                      .filter(Boolean)
                      .slice(0, 3)
                      .map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-lg bg-stone-50 border border-stone-200 text-stone-600 text-[10px] font-bold"
                        >
                          #{tag}
                        </span>
                      ))}
                  </div>
                )}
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
              {idx === 2 && (
                <AdBanner
                  slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_FEED}
                  label="首頁列表廣告版位（支持 Taiwan+1 永久免費使用）"
                />
              )}
              </div>
            );
          })}
          </>
        )}
      </section>

      <SiteFooter />

      {/* Floating Warm White Back to Top & Refresh Button */}
      <div className="fixed bottom-24 right-4 sm:right-[max(1rem,calc(50%-240px))] z-30">
        <button
          type="button"
          onClick={handleBackToTopAndRefresh}
          className="btn-3d px-4 py-3 rounded-full bg-white hover:bg-stone-50 text-stone-800 font-black text-xs flex items-center gap-1.5"
          aria-label="回到頂部並刷新頁面"
        >
          {refreshing ? (
            <RefreshCw className="w-4 h-4 animate-spin text-orange-500" />
          ) : (
            <ArrowUp className="w-4 h-4 text-orange-500" />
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
