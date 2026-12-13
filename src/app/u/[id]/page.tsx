"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, UserPlus, UserCheck, Users, Ban } from "lucide-react";
import { getCategoryDisplay } from "@/lib/constants";
import { Avatar } from "@/components/Avatar";
import { LoginPromptModal } from "@/components/LoginPromptModal";

interface PublicProfile {
  id: string;
  isSelf: boolean;
  displayName: string;
  isAnonymous: boolean;
  image: string | null;
  avatarColor: string;
  bio: string;
  city: string;
  interests: string;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
  isBlocked?: boolean;
  posts: Array<{
    id: string;
    title: string;
    category: string;
    customCategory?: string;
    city: string;
    isOnline: boolean;
    startTime: string;
    maxMembers: number;
    memberCount: number;
    status: string;
  }>;
}

export default function PublicUserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id || "");

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [blockLoading, setBlockLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/users/${id}`)
      .then(async (res) => {
        if (res.status === 401) {
          setNeedsAuth(true);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setProfile(data.profile);
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleToggleFollow() {
    if (!profile || followLoading) return;
    setFollowLoading(true);
    try {
      const res = await fetch(`/api/users/${id}/follow`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                isFollowing: data.following,
                followersCount: prev.followersCount + (data.following ? 1 : -1),
              }
            : prev
        );
      }
    } finally {
      setFollowLoading(false);
    }
  }

  async function handleToggleBlock() {
    if (!profile || blockLoading) return;
    const msg = profile.isBlocked
      ? `確定要解除封鎖「${profile.displayName}」嗎？`
      : `確定要封鎖「${profile.displayName}」嗎？封鎖後將隱藏對方貼文，且對方無法加入你的團。`;
    if (!confirm(msg)) return;

    setBlockLoading(true);
    try {
      const res = await fetch(`/api/users/${id}/block`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                isBlocked: data.blocked,
                isFollowing: data.blocked ? false : prev.isFollowing,
              }
            : prev
        );
      }
    } finally {
      setBlockLoading(false);
    }
  }

  if (needsAuth) {
    return (
      <main className="min-h-screen bg-white">
        <LoginPromptModal
          open={true}
          onClose={() => router.push("/")}
          title="登入後查看夥伴個人專頁"
          callbackUrl={`/u/${id}`}
        />
      </main>
    );
  }

  if (loading) {
    return (
      <main className="p-4">
        <div className="h-44 rounded-3xl bg-white border border-stone-200 animate-pulse" />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="p-6 text-center space-y-2">
        <p className="font-bold text-stone-700">找不到這位夥伴</p>
        <Link href="/" className="text-sm text-orange-600 font-bold">
          返回首頁
        </Link>
      </main>
    );
  }

  const interestTags = profile.interests
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <main className="min-h-screen pb-10">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/70 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-stone-100 text-stone-700"
          aria-label="返回"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-black text-stone-900">夥伴個人專頁</h1>
      </header>

      <div className="p-4 space-y-4">
        <section className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <Avatar
                displayName={profile.displayName}
                image={profile.image}
                avatarColor={profile.avatarColor}
                isAnonymous={profile.isAnonymous}
                size="lg"
              />
              <div>
                <h2 className="text-lg font-black text-stone-900">{profile.displayName}</h2>
                <div className="flex items-center gap-1 text-xs text-stone-500 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-500" />
                  <span>{profile.city}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-stone-600 mt-2">
                  <span>
                    <strong className="text-stone-900">{profile.followersCount}</strong> 粉絲
                  </span>
                  <span>
                    <strong className="text-stone-900">{profile.followingCount}</strong> 追蹤中
                  </span>
                </div>
              </div>
            </div>

            {!profile.isSelf && (
              <div className="flex flex-col gap-1.5 shrink-0">
                <button
                  onClick={handleToggleFollow}
                  disabled={followLoading || profile.isBlocked}
                  className={`btn-3d-sm px-4 py-2 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 ${
                    profile.isFollowing
                      ? "bg-white text-stone-700"
                      : "bg-orange-400 text-stone-950"
                  }`}
                >
                  {profile.isFollowing ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" /> 已追蹤
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" /> 追蹤
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleToggleBlock}
                  disabled={blockLoading}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 border ${
                    profile.isBlocked
                      ? "bg-rose-50 text-rose-700 border-rose-300"
                      : "bg-white text-stone-500 border-stone-200 hover:text-rose-600"
                  }`}
                >
                  <Ban className="w-3 h-3" />
                  {profile.isBlocked ? "已封鎖（解除）" : "封鎖"}
                </button>
              </div>
            )}
          </div>

          {profile.bio && (
            <p className="text-sm text-stone-700 leading-relaxed bg-stone-50 p-3.5 rounded-2xl">
              {profile.bio}
            </p>
          )}

          {interestTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {interestTags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Hosted Squads */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold text-stone-500 px-1">
            發起過的公開揪團（{profile.posts.length}）
          </h3>
          {profile.posts.length === 0 ? (
            <div className="p-6 text-center bg-white rounded-3xl border border-stone-200/70 text-xs text-stone-400">
              目前還沒有公開揪團紀錄
            </div>
          ) : (
            profile.posts.map((p) => {
              const cat = getCategoryDisplay(p.category, p.customCategory);
              return (
                <Link
                  key={p.id}
                  href={`/squad/${p.id}`}
                  className={`block p-4 rounded-3xl bg-white border-2 border-stone-200 border-l-[6px] ${
                    p.isOnline ? "border-l-violet-600" : "border-l-orange-500"
                  } hover:border-stone-400 transition-all`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black text-white ${
                          p.isOnline ? "bg-violet-600" : "bg-orange-500"
                        }`}
                      >
                        {p.isOnline ? "🌐 線上" : `📍 ${p.city}`}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${cat.badgeClass}`}>
                        {cat.emoji} {cat.label}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-stone-600 inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {p.memberCount}/{p.maxMembers}
                    </span>
                  </div>
                  <div className="font-black text-sm text-stone-800">{p.title}</div>
                </Link>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
