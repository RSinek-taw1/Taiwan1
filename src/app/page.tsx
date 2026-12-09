"use client";

import { useCallback, useEffect, useState } from "react";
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
} from "lucide-react";
import {
  CATEGORY_MAP,
  SQUAD_CATEGORIES,
  TAIWAN_CITIES,
} from "@/lib/constants";
import { Avatar } from "@/components/Avatar";
import { LoginPromptModal } from "@/components/LoginPromptModal";
import { PwaInstallBanner } from "@/components/PwaInstallBanner";

interface GuestPost {
  id: string;
  locked: true;
  title: string;
  category: string;
  isOnline: boolean;
  city: string;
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
  startTime: string;
  timeFlexibility: string;
  description: string;
  maxMembers: number;
  memberCount: number;
  status: string;
  isJoined: boolean;
  isHost: boolean;
  commentCount: number;
  messageCount: number;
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
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const [city, setCity] = useState("all");
  const [category, setCategory] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (city !== "all") params.set("city", city);
      if (category !== "all") params.set("category", category);
      if (timeFilter !== "all") params.set("time", timeFilter);
      if (query.trim()) params.set("q", query.trim());

      const res = await fetch(`/api/posts?${params.toString()}`);
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [city, category, timeFilter, query]);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      loadFeed();
    }, 180);
    return () => clearTimeout(t);
  }, [loadFeed]);

  return (
    <main className="min-h-screen">
      {/* Top Sticky Brand Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/70 px-4 py-3">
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
      <section className="mx-4 mt-3 p-4 rounded-3xl bg-gradient-to-br from-orange-50 via-rose-50/70 to-amber-50 border border-orange-200/60">
        <div className="flex items-center gap-1.5 text-orange-600 text-xs font-bold mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>沒有人應該一個人，一起終結孤單！</span>
        </div>
        <p className="text-xs text-stone-600 leading-relaxed">
          讓全台灣人任何空出的時間，都可以找到志同道合的夥伴——慢跑、羽球、圖書館讀書、喝咖啡、探店吃飯、爬山，甚至線上打遊戲或一起看直播！
        </p>
      </section>

      {/* Search & Filters */}
      <section className="px-4 mt-4 space-y-2.5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜尋想做的事（羽球、拉麵、讀書、遊戲...）"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl bg-white border border-stone-200 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400/60"
            />
          </div>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="選擇縣市或線上"
            className="px-3 py-2.5 rounded-2xl bg-white border border-stone-200 text-sm font-bold text-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-400/60"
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
            全部活動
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

        {/* Time Quick Filters (Logged-in users only) */}
        {authenticated && (
          <div className="flex items-center gap-2 pt-0.5">
            {[
              { id: "all", label: "全部時間" },
              { id: "today", label: "今天" },
              { id: "tomorrow", label: "明天" },
              { id: "week", label: "7 天內" },
            ].map((tf) => (
              <button
                key={tf.id}
                onClick={() => setTimeFilter(tf.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  timeFilter === tf.id
                    ? "bg-orange-100 text-orange-700"
                    : "text-stone-500 hover:bg-stone-100"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Guest Info Strip */}
      {!loading && !authenticated && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-2xl bg-stone-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <Lock className="w-4 h-4 text-orange-400 shrink-0" />
            <span>目前為訪客模式，僅顯示標題與標籤</span>
          </div>
          <button
            onClick={() => setLoginModalOpen(true)}
            className="px-3 py-1 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold shrink-0"
          >
            解鎖全部
          </button>
        </div>
      )}

      {/* Feed List */}
      <section className="px-4 mt-4 space-y-3 pb-8">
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
            <p className="font-bold text-stone-800">目前這個條件還沒有揪團</p>
            <p className="text-xs text-stone-500 mt-1">
              不如你來當第一個主揪，讓全台灣的夥伴一起 +1！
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

            if (post.locked) {
              return (
                <article
                  key={post.id}
                  onClick={() => setLoginModalOpen(true)}
                  className="p-4 rounded-3xl bg-white border border-stone-200/80 shadow-xs hover:border-orange-300 transition-all cursor-pointer active:scale-[0.99]"
                >
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cat.badgeClass}`}
                    >
                      {cat.emoji} {cat.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        post.isOnline
                          ? "bg-violet-50 text-violet-700"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {post.isOnline ? (
                        <Globe className="w-3 h-3" />
                      ) : (
                        <MapPin className="w-3 h-3" />
                      )}
                      {post.city}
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
                </article>
              );
            }

            const isFull = post.status === "FULL" || post.memberCount >= post.maxMembers;
            const isClosed = post.status === "CLOSED";

            return (
              <Link
                key={post.id}
                href={`/squad/${post.id}`}
                className="block p-4 rounded-3xl bg-white border border-stone-200/80 shadow-xs hover:border-orange-300 transition-all active:scale-[0.99]"
              >
                {/* Badges Row */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cat.badgeClass}`}
                    >
                      {cat.emoji} {cat.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        post.isOnline
                          ? "bg-violet-50 text-violet-700"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {post.isOnline ? (
                        <Globe className="w-3 h-3" />
                      ) : (
                        <MapPin className="w-3 h-3" />
                      )}
                      {post.city}
                      {post.district && !post.isOnline ? ` ${post.district}` : ""}
                    </span>
                  </div>

                  {post.isJoined ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold shrink-0">
                      {post.isHost ? "我是主揪" : "已 +1 加入"}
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

                {/* Time & Location */}
                <div className="mt-3 flex flex-col gap-1 text-xs text-stone-600 bg-stone-50/90 rounded-2xl p-2.5">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    <span className="font-bold text-stone-800">
                      {formatTaiwanTime(post.startTime)}
                    </span>
                    <span className="text-stone-400">·</span>
                    <span className="text-stone-500 truncate">{post.timeFlexibility}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {post.isOnline ? (
                      <Globe className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    )}
                    <span className="truncate">{post.locationDetail}</span>
                  </div>
                </div>

                {/* Footer: Author & Squad Stats */}
                <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar
                      displayName={post.author.displayName}
                      image={post.author.image}
                      avatarColor={post.author.avatarColor}
                      isAnonymous={post.author.isAnonymous}
                      size="sm"
                    />
                    <span className="text-xs font-bold text-stone-700 truncate">
                      {post.author.displayName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-stone-500 shrink-0">
                    <span className="inline-flex items-center gap-1 font-bold text-stone-700">
                      <Users className="w-3.5 h-3.5 text-orange-500" />
                      {post.memberCount}/{post.maxMembers}
                    </span>
                    <span className="inline-flex items-center gap-1">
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

      <LoginPromptModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />
    </main>
  );
}
