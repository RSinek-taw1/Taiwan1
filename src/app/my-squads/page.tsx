"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, MapPin, MessageCircle, Users, Globe, Bookmark } from "lucide-react";
import { getCategoryDisplay } from "@/lib/constants";
import { getOrCreateGuestId } from "@/lib/guestId";
import { LoginPromptModal } from "@/components/LoginPromptModal";

interface MySquadItem {
  id: string;
  title: string;
  category: string;
  customCategory?: string;
  isOnline: boolean;
  city: string;
  locationDetail: string;
  startTime: string;
  maxMembers: number;
  memberCount: number;
  status: string;
  isActivityEnded?: boolean;
  isRecruitExpired?: boolean;
  isJoined?: boolean;
  isHost: boolean;
  messageCount: number;
}

export default function MySquadsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"joined" | "hosted" | "following" | "bookmarked">("joined");
  const [posts, setPosts] = useState<MySquadItem[]>([]);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const guestId = getOrCreateGuestId();
    fetch(`/api/posts?mine=${tab}&guestId=${encodeURIComponent(guestId)}`)
      .then((r) => r.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
        setPosts(data.authenticated && Array.isArray(data.posts) ? data.posts : []);
      })
      .finally(() => setLoading(false));
  }, [tab]);

  if (authenticated === false) {
    return (
      <main className="min-h-screen bg-[#faf6f0]">
        <LoginPromptModal
          open={true}
          onClose={() => router.push("/")}
          title="登入查看你的組隊與聊天室"
          subtitle="使用 Google 或 LINE 登入，管理你發起、+1 加入與收藏的揪團！"
          callbackUrl="/my-squads"
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf6f0] pb-10">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-stone-200 px-4 pt-3 pb-0">
        <h1 className="text-base font-black text-stone-800 mb-3">我的組隊</h1>
        <div className="grid grid-cols-4">
          {[
            { id: "joined", label: "我參加的" },
            { id: "hosted", label: "我發起的" },
            { id: "following", label: "追蹤動態" },
            { id: "bookmarked", label: "我收藏的" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as "joined" | "hosted" | "following" | "bookmarked")}
              className={`pb-2.5 text-xs font-black border-b-2 transition-colors ${
                tab === t.id
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <section className="p-4 space-y-3">
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-28 rounded-3xl bg-white border-2 border-stone-200 animate-pulse" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-14 px-6 bg-white rounded-3xl border-2 border-stone-200">
            <div className="text-3xl mb-2">
              {tab === "bookmarked" ? "🔖" : "🤝"}
            </div>
            <p className="font-black text-stone-800">
              {tab === "joined"
                ? "你還沒有 +1 加入任何揪團"
                : tab === "hosted"
                ? "你還沒有發起過揪團"
                : tab === "following"
                ? "你追蹤的主揪目前還沒有新開團"
                : "你還沒有收藏任何揪團"}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              去探索大廳逛逛，或是發起一場你想做的活動吧！
            </p>
            <Link
              href={tab === "hosted" ? "/create" : "/"}
              className="btn-3d inline-block mt-4 px-5 py-2.5 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 text-sm font-black"
            >
              {tab === "hosted" ? "發起第一個揪團" : "去探索揪團"}
            </Link>
          </div>
        ) : (
          posts.map((post) => {
            const cat = getCategoryDisplay(post.category, post.customCategory);
            const isOnline = post.isOnline;
            return (
              <Link
                key={post.id}
                href={`/squad/${post.id}`}
                className={`block p-4 rounded-3xl bg-white border-2 border-stone-200 border-l-[6px] ${
                  isOnline ? "border-l-violet-600" : "border-l-orange-500"
                } shadow-xs hover:border-stone-400 transition-all`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black text-stone-950 ${
                        isOnline ? "bg-violet-300" : "bg-orange-300"
                      }`}
                    >
                      {isOnline ? "🌐 線上" : `📍 ${post.city}`}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${cat.badgeClass}`}>
                      {cat.emoji} {cat.label}
                    </span>
                    {post.isActivityEnded && (
                      <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[10px] font-black">
                        已結束
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-black flex items-center gap-1 shrink-0 ${
                      isOnline ? "text-violet-600" : "text-orange-600"
                    }`}
                  >
                    {tab === "bookmarked" ? (
                      <>
                        <Bookmark className="w-3.5 h-3.5" /> 查看詳情
                      </>
                    ) : tab === "following" && !post.isJoined ? (
                      <>查看並 +1</>
                    ) : (
                      <>
                        <MessageCircle className="w-3.5 h-3.5" /> 聊天室 ({post.messageCount})
                      </>
                    )}
                  </span>
                </div>
                <h2 className="text-sm font-black text-stone-800">{post.title}</h2>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
                  <span className="inline-flex items-center gap-1">
                    <Clock className={`w-3.5 h-3.5 ${isOnline ? "text-violet-600" : "text-orange-500"}`} />
                    {new Date(post.startTime).toLocaleString("zh-TW", {
                      month: "numeric",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    {isOnline ? (
                      <Globe className="w-3.5 h-3.5 text-violet-600" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-orange-500" />
                    )}
                    {post.city}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-stone-700">
                    <Users className="w-3.5 h-3.5" />
                    {post.memberCount}/{post.maxMembers}
                  </span>
                </div>
              </Link>
            );
          })
        )}
      </section>
    </main>
  );
}
