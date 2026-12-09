"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Ghost, LogOut, Save, ExternalLink, Check } from "lucide-react";
import { TAIWAN_CITIES } from "@/lib/constants";
import { Avatar } from "@/components/Avatar";
import { LoginPromptModal } from "@/components/LoginPromptModal";

interface UserProfile {
  id: string;
  provider: string;
  displayName: string;
  isAnonymous: boolean;
  anonymousCode: string;
  image: string | null;
  avatarColor: string;
  bio: string;
  city: string;
  interests: string;
  followersCount: number;
  followingCount: number;
  hostedCount: number;
  joinedCount: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("台北市");
  const [interests, setInterests] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUser(d.user);
          setDisplayName(d.user.displayName);
          setIsAnonymous(d.user.isAnonymous);
          setBio(d.user.bio || "");
          setCity(d.user.city || "台北市");
          setInterests(d.user.interests || "");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          isAnonymous,
          bio,
          city,
          interests,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        setUser((prev) => (prev ? { ...prev, ...d.user } : prev));
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  }

  if (!loading && !user) {
    return (
      <main className="min-h-screen bg-[#faf8f5]">
        <LoginPromptModal
          open={true}
          onClose={() => router.push("/")}
          title="登入管理你的個人專頁"
          subtitle="可自由設定匿名或自訂暱稱、撰寫自我介紹，讓志同道合的夥伴追蹤你！"
          callbackUrl="/profile"
        />
      </main>
    );
  }

  if (loading || !user) {
    return (
      <main className="p-4">
        <div className="h-48 rounded-3xl bg-white border border-stone-200 animate-pulse" />
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-10">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/70 px-4 py-3 flex items-center justify-between">
        <h1 className="text-base font-black text-stone-900">個人專頁與設定</h1>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 hover:text-rose-600 px-2.5 py-1.5 rounded-xl hover:bg-rose-50"
        >
          <LogOut className="w-3.5 h-3.5" /> 登出
        </button>
      </header>

      <div className="p-4 space-y-4">
        {/* Profile Summary Card */}
        <section className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
          <div className="flex items-center gap-4">
            <Avatar
              displayName={displayName || user.displayName}
              image={user.image}
              avatarColor={user.avatarColor}
              isAnonymous={isAnonymous}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <div className="text-lg font-black text-stone-900 truncate">
                {isAnonymous ? `匿名夥伴 #${user.anonymousCode}` : displayName || user.displayName}
              </div>
              <div className="text-xs text-stone-500 mt-0.5">
                登入方式：{user.provider.toUpperCase()} · 常出沒：{city}
              </div>
              <Link
                href={`/u/${user.id}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 mt-1.5"
              >
                預覽我的公開專頁 <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2 mt-5 pt-4 border-t border-stone-100 text-center">
            <div>
              <div className="text-base font-black text-stone-900">{user.followersCount}</div>
              <div className="text-[11px] text-stone-500">粉絲追蹤</div>
            </div>
            <div>
              <div className="text-base font-black text-stone-900">{user.followingCount}</div>
              <div className="text-[11px] text-stone-500">追蹤中</div>
            </div>
            <div>
              <div className="text-base font-black text-stone-900">{user.hostedCount}</div>
              <div className="text-[11px] text-stone-500">發起揪團</div>
            </div>
            <div>
              <div className="text-base font-black text-stone-900">{user.joinedCount}</div>
              <div className="text-[11px] text-stone-500">參與 +1</div>
            </div>
          </div>
        </section>

        {/* Edit Form */}
        <form
          onSubmit={handleSave}
          className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-black text-stone-900">編輯個人專頁</h2>

          {/* Anonymous Mode Toggle */}
          <label className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 cursor-pointer">
            <div className="flex items-center gap-2.5">
              <Ghost className="w-5 h-5 text-stone-600" />
              <div>
                <div className="text-sm font-bold text-stone-800">開啟全域匿名模式</div>
                <div className="text-[11px] text-stone-500">
                  開啟後將顯示為「匿名夥伴 #{user.anonymousCode}」
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-5 h-5 accent-orange-500"
            />
          </label>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700">自訂顯示名稱</label>
            <input
              type="text"
              required
              maxLength={24}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700">常出沒縣市</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              {TAIWAN_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700">自我介紹（讓想追蹤你的夥伴更認識你）</label>
            <textarea
              rows={3}
              maxLength={240}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="例如：喜歡週末打羽球、探店吃美食、線上打 ARAM，輕鬆相處無壓力！"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700">興趣標籤（用逗號分隔）</label>
            <input
              type="text"
              maxLength={120}
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="羽球,慢跑,咖啡廳,讀書,英雄聯盟"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            {savedToast ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" /> 已儲存個人資料！
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> {saving ? "儲存中..." : "儲存設定"}
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
