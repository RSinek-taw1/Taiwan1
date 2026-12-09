"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, MapPin, MessageCircle, Users, Globe } from "lucide-react";
import { CATEGORY_MAP } from "@/lib/constants";
import { LoginPromptModal } from "@/components/LoginPromptModal";

interface MySquadItem {
  id: string;
  title: string;
  category: string;
  isOnline: boolean;
  city: string;
  locationDetail: string;
  startTime: string;
  maxMembers: number;
  memberCount: number;
  status: string;
  isHost: boolean;
  messageCount: number;
}

export default function MySquadsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"joined" | "hosted">("joined");
  const [posts, setPosts] = useState<MySquadItem[]>([]);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/posts?mine=${tab}`)
      .then((r) => r.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
        setPosts(data.authenticated && Array.isArray(data.posts) ? data.posts : []);
      })
      .finally(() => setLoading(false));
  }, [tab]);

  if (authenticated === false) {
    return (
      <main className="min-h-screen bg-[#faf8f5]">
        <LoginPromptModal
          open={true}
          onClose={() => router.push("/")}
          title="登入查看你的組隊與聊天室"
          subtitle="使用 Google 或 LINE 登入，管理你發起與 +1 加入的揪團！"
          callbackUrl="/my-squads"
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-10">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/70 px-4 pt-3 pb-0">
        <h1 className="text-base font-black text-stone-900 mb-3">我的組隊</h1>
        <div className="grid grid-cols-2">
          <button
            onClick={() => setTab("joined")}
            className={`pb-2.5 text-sm font-bold border-b-2 transition-colors ${
              tab === "joined"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-stone-500"
            }`}
          >
            我參加的 (+1)
          </button>
          <button
            onClick={() => setTab("hosted")}
            className={`pb-2.5 text-sm font-bold border-b-2 transition-colors ${
              tab === "hosted"
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-stone-500"
            }`}
          >
            我發起的團
          </button>
        </div>
      </header>

      <section className="p-4 space-y-3">
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-28 rounded-3xl bg-white border border-stone-200 animate-pulse" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-14 px-6 bg-white rounded-3xl border border-stone-200/70">
            <div className="text-3xl mb-2">🤝</div>
            <p className="font-bold text-stone-800">
              {tab === "joined" ? "你還沒有 +1 加入任何揪團" : "你還沒有發起過揪團"}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              去探索大廳逛逛，或是發起一場你想做的活動吧！
            </p>
            <Link
              href={tab === "joined" ? "/" : "/create"}
              className="inline-block mt-4 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-sm font-bold"
            >
              {tab === "joined" ? "去探索揪團" : "發起第一個揪團"}
            </Link>
          </div>
        ) : (
          posts.map((post) => {
            const cat = CATEGORY_MAP[post.category] || CATEGORY_MAP.other;
            return (
              <Link
                key={post.id}
                href={`/squad/${post.id}`}
                className="block p-4 rounded-3xl bg-white border border-stone-200/80 shadow-xs hover:border-orange-300 transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cat.badgeClass}`}>
                    {cat.emoji} {cat.label}
                  </span>
                  <span className="text-[11px] font-bold text-orange-600 flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    進入聊天室 ({post.messageCount})
                  </span>
                </div>
                <h2 className="text-sm font-bold text-stone-900">{post.title}</h2>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-orange-500" />
                    {new Date(post.startTime).toLocaleString("zh-TW", {
                      month: "numeric",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    {post.isOnline ? (
                      <Globe className="w-3.5 h-3.5 text-violet-500" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    )}
                    {post.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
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
