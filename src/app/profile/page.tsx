"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Ghost, LogOut, Save, ExternalLink, Check, X, MapPin, Ban } from "lucide-react";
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

  // Follows modal state
  const [followModal, setFollowModal] = useState<"following" | "followers" | null>(null);
  const [followList, setFollowList] = useState<
    Array<{
      id: string;
      displayName: string;
      isAnonymous: boolean;
      image: string | null;
      avatarColor: string;
      city: string;
      bio: string;
      isFollowing: boolean;
    }>
  >([]);
  const [loadingFollows, setLoadingFollows] = useState(false);

  // Blocked users modal state
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState<
    Array<{
      id: string;
      displayName: string;
      isAnonymous: boolean;
      image: string | null;
      avatarColor: string;
      city: string;
    }>
  >([]);
  const [loadingBlocks, setLoadingBlocks] = useState(false);

  async function openBlockModal() {
    setBlockModalOpen(true);
    setLoadingBlocks(true);
    try {
      const res = await fetch("/api/users/me/blocks");
      if (res.ok) {
        const data = await res.json();
        setBlockedUsers(data.users || []);
      }
    } finally {
      setLoadingBlocks(false);
    }
  }

  async function handleUnblock(targetId: string) {
    const res = await fetch(`/api/users/${targetId}/block`, { method: "POST" });
    if (res.ok) {
      setBlockedUsers((prev) => prev.filter((u) => u.id !== targetId));
    }
  }

  async function openFollowModal(type: "following" | "followers") {
    setFollowModal(type);
    setLoadingFollows(true);
    try {
      const res = await fetch(`/api/users/me/follows?type=${type}`);
      if (res.ok) {
        const data = await res.json();
        setFollowList(data.users || []);
      }
    } finally {
      setLoadingFollows(false);
    }
  }

  async function toggleFollowInModal(targetId: string) {
    const res = await fetch(`/api/users/${targetId}/follow`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setFollowList((prev) =>
        prev.map((u) => (u.id === targetId ? { ...u, isFollowing: data.following } : u))
      );
      setUser((prev) =>
        prev
          ? {
              ...prev,
              followingCount: prev.followingCount + (data.following ? 1 : -1),
            }
          : prev
      );
    }
  }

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
      <main className="min-h-screen bg-[#faf6f0]">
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
          className="btn-3d-sm inline-flex items-center gap-1 text-xs font-black text-stone-700 bg-white hover:bg-stone-50 px-3 py-1.5 rounded-xl"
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

          {/* Stats (Followers & Following clickable!) */}
          <div className="grid grid-cols-4 gap-2 mt-5 pt-4 border-t border-stone-100 text-center">
            <button
              type="button"
              onClick={() => openFollowModal("followers")}
              className="py-1.5 rounded-2xl hover:bg-orange-50 transition-colors"
            >
              <div className="text-base font-black text-stone-900">{user.followersCount}</div>
              <div className="text-[11px] font-bold text-orange-600">粉絲追蹤 ▾</div>
            </button>
            <button
              type="button"
              onClick={() => openFollowModal("following")}
              className="py-1.5 rounded-2xl hover:bg-orange-50 transition-colors"
            >
              <div className="text-base font-black text-stone-900">{user.followingCount}</div>
              <div className="text-[11px] font-bold text-orange-600">追蹤中 ▾</div>
            </button>
            <div className="py-1.5">
              <div className="text-base font-black text-stone-900">{user.hostedCount}</div>
              <div className="text-[11px] text-stone-500">發起揪團</div>
            </div>
            <div className="py-1.5">
              <div className="text-base font-black text-stone-900">{user.joinedCount}</div>
              <div className="text-[11px] text-stone-500">參與 +1</div>
            </div>
          </div>
            <button
              type="button"
              onClick={openBlockModal}
              className="mt-3 w-full py-2 px-3 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-xs font-bold text-stone-600 flex items-center justify-center gap-1.5"
            >
              <Ban className="w-3.5 h-3.5 text-stone-500" />
              管理已封鎖名單
            </button>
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
            className="btn-3d w-full py-3.5 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {savedToast ? (
              <>
                <Check className="w-4 h-4" /> 已儲存個人資料！
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> {saving ? "儲存中..." : "儲存設定"}
              </>
            )}
          </button>
        </form>
      </div>

      {/* Blocked Users Modal */}
      {blockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border-2 border-stone-200 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-stone-800 flex items-center gap-1.5">
                <Ban className="w-4 h-4 text-stone-600" />
                已封鎖名單
              </h2>
              <button
                type="button"
                onClick={() => setBlockModalOpen(false)}
                className="btn-3d-sm p-1.5 rounded-xl bg-white text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2.5 flex-1">
              {loadingBlocks ? (
                <div className="py-8 text-center text-xs text-stone-400">載入中...</div>
              ) : blockedUsers.length === 0 ? (
                <div className="py-10 text-center text-xs text-stone-500">
                  目前沒有封鎖任何用戶
                </div>
              ) : (
                blockedUsers.map((u) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar
                        displayName={u.displayName}
                        image={u.image}
                        avatarColor={u.avatarColor}
                        isAnonymous={u.isAnonymous}
                        size="sm"
                      />
                      <span className="text-xs font-black text-stone-800 truncate">
                        {u.displayName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnblock(u.id)}
                      className="btn-3d-sm px-3 py-1.5 rounded-xl bg-white text-stone-700 text-[11px] font-black shrink-0"
                    >
                      解除封鎖
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Followers / Following Modal */}
      {followModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border-2 border-stone-200 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-stone-800">
                {followModal === "following" ? "我追蹤的夥伴" : "追蹤我的粉絲"}
              </h2>
              <button
                type="button"
                onClick={() => setFollowModal(null)}
                className="btn-3d-sm p-1.5 rounded-xl bg-white text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 flex-1">
              {loadingFollows ? (
                <div className="py-8 text-center text-xs text-stone-400">載入中...</div>
              ) : followList.length === 0 ? (
                <div className="py-10 text-center text-xs text-stone-500">
                  {followModal === "following"
                    ? "目前還沒有追蹤任何夥伴，去逛逛揪團認識新朋友吧！"
                    : "目前還沒有粉絲，發起一場有趣的揪團就能吸引同好追蹤！"}
                </div>
              ) : (
                followList.map((u) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-2.5"
                  >
                    <Link
                      href={`/u/${u.id}`}
                      onClick={() => setFollowModal(null)}
                      className="flex items-center gap-2.5 min-w-0 flex-1"
                    >
                      <Avatar
                        displayName={u.displayName}
                        image={u.image}
                        avatarColor={u.avatarColor}
                        isAnonymous={u.isAnonymous}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-black text-stone-800 truncate">
                          {u.displayName}
                        </div>
                        <div className="text-[10px] text-stone-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-orange-500" />
                          <span>{u.city}</span>
                        </div>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFollowInModal(u.id)}
                      className={`btn-3d-sm px-3 py-1.5 rounded-xl text-[11px] font-black shrink-0 ${
                        u.isFollowing
                          ? "bg-white text-stone-700"
                          : "bg-orange-400 text-stone-950"
                      }`}
                    >
                      {u.isFollowing ? "已追蹤" : "+ 追蹤"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
