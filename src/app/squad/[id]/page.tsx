"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Globe,
  MapPin,
  Users,
  Lock,
  MessageSquare,
  Send,
  UserPlus,
  UserMinus,
  Trash2,
  CheckCircle2,
  XCircle,
  Shield,
  CalendarClock,
  Timer,
  ExternalLink,
  Flag,
  X,
  Pencil,
  CalendarPlus,
  Copy,
  Check,
} from "lucide-react";
import {
  buildGoogleMapsLink,
  COST_OPTIONS,
  DURATION_OPTIONS,
  formatDuration,
  getCategoryDisplay,
  LEGAL_DISCLAIMER_SHORT,
  VIBE_TAG_OPTIONS,
} from "@/lib/constants";
import { getOrCreateGuestId } from "@/lib/guestId";
import { Avatar } from "@/components/Avatar";
import { LoginPromptModal } from "@/components/LoginPromptModal";
import { ReactionBar } from "@/components/ReactionBar";
import { AdBanner } from "@/components/AdBanner";

interface SquadDetail {
  id: string;
  title: string;
  category: string;
  customCategory?: string;
  isOnline: boolean;
  city: string;
  district: string;
  locationDetail: string;
  googleMapsUrl: string;
  latitude: number | null;
  longitude: number | null;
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
  isActivityEnded?: boolean;
  isRecruitExpired?: boolean;
  isChatReadOnly?: boolean;
  isHost: boolean;
  isJoined: boolean;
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
    bio: string;
  };
  members: Array<{
    id: string;
    userId: string | null;
    isSelf: boolean;
    isHost: boolean;
    displayName: string;
    isAnonymous: boolean;
    image: string | null;
    avatarColor: string;
    note: string;
  }>;
  comments: Array<{
    id: string;
    content: string;
    createdAt: string;
    isHost: boolean;
    author: {
      id: string | null;
      displayName: string;
      isAnonymous: boolean;
      image: string | null;
      avatarColor: string;
    };
  }>;
}

interface ChatMessage {
  id: string;
  content: string;
  createdAt: string;
  isSelf: boolean;
  isHost: boolean;
  sender: {
    id: string | null;
    displayName: string;
    isAnonymous: boolean;
    image: string | null;
    avatarColor: string;
  };
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("zh-TW", {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function SquadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id || "");

  const [loading, setLoading] = useState(true);
  const [lockedPost, setLockedPost] = useState<{
    id: string;
    title: string;
    category: string;
    customCategory?: string;
    isOnline: boolean;
    city: string;
    likeCount: number;
    bookmarkCount: number;
    isLiked: boolean;
    isBookmarked: boolean;
  } | null>(null);
  const [post, setPost] = useState<SquadDetail | null>(null);
  const [error, setError] = useState("");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<"chat" | "comments">("chat");
  const [joinLoading, setJoinLoading] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const [commentInput, setCommentInput] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  // Report modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<"spam" | "harassment" | "fake" | "unsafe" | "other">("spam");
  const [reportDetail, setReportDetail] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reportedDone, setReportedDone] = useState(false);

  // Host Edit modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editMapsUrl, setEditMapsUrl] = useState("");
  const [editStartTime, setEditStartTime] = useState("");
  const [editRecruitEnd, setEditRecruitEnd] = useState("");
  const [editDuration, setEditDuration] = useState(120);
  const [editMaxMembers, setEditMaxMembers] = useState(4);
  const [editCostType, setEditCostType] = useState("AA 制");
  const [editVibeTags, setEditVibeTags] = useState<string[]>([]);
  const [editDescription, setEditDescription] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [promoCopied, setPromoCopied] = useState(false);

  const loadPost = useCallback(async () => {
    try {
      const guestId = getOrCreateGuestId();
      const res = await fetch(`/api/posts/${id}?guestId=${encodeURIComponent(guestId)}`);
      const data = await res.json();
      if (res.status === 401 && data.locked) {
        setLockedPost(data.post);
        setPost(null);
        return;
      }
      if (!res.ok) {
        setError(data.error || "找不到這篇揪團");
        return;
      }
      setLockedPost(null);
      setPost(data.post);
    } catch {
      setError("載入失敗");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadMessages = useCallback(async () => {
    if (!post?.isJoined && !post?.isHost) return;
    try {
      const res = await fetch(`/api/posts/${id}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch {
      // ignore transient polling error
    }
  }, [id, post?.isJoined, post?.isHost]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  useEffect(() => {
    if (!post?.isJoined && !post?.isHost) return;
    loadMessages();
    const timer = setInterval(loadMessages, 4000);
    return () => clearInterval(timer);
  }, [post?.isJoined, post?.isHost, loadMessages]);

  useEffect(() => {
    if (activeTab === "chat" && messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeTab, messages.length]);

  async function handleToggleJoin() {
    setJoinLoading(true);
    try {
      const res = await fetch(`/api/posts/${id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "操作失敗");
        return;
      }
      await loadPost();
      if (data.joined) {
        setActiveTab("chat");
      }
    } finally {
      setJoinLoading(false);
    }
  }

  async function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;
    setSendingChat(true);
    try {
      const res = await fetch(`/api/posts/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: chatInput.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data.message]);
        setChatInput("");
        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      }
    } finally {
      setSendingChat(false);
    }
  }

  async function handleSendComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentInput.trim() || sendingComment) return;
    setSendingComment(true);
    try {
      const res = await fetch(`/api/posts/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentInput.trim() }),
      });
      if (res.ok) {
        setCommentInput("");
        await loadPost();
      }
    } finally {
      setSendingComment(false);
    }
  }

  async function handleToggleStatus() {
    if (!post) return;
    const nextStatus = post.status === "CLOSED" ? "OPEN" : "CLOSED";
    const res = await fetch(`/api/posts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) await loadPost();
  }

  async function handleDelete() {
    if (!confirm("確定要刪除這篇揪團嗎？刪除後無法復原。")) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/");
  }

  function toDatetimeLocal(iso: string | null) {
    if (!iso) return "";
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  }

  function openEditModal() {
    if (!post) return;
    setEditTitle(post.title);
    setEditLocation(post.locationDetail);
    setEditMapsUrl(post.googleMapsUrl || "");
    setEditStartTime(toDatetimeLocal(post.startTime));
    setEditRecruitEnd(toDatetimeLocal(post.recruitEndTime));
    setEditDuration(post.durationMinutes);
    setEditMaxMembers(post.maxMembers);
    setEditCostType(post.costType || "AA 制");
    setEditVibeTags((post.vibeTags || "").split(",").filter(Boolean));
    setEditDescription(post.description);
    setEditError("");
    setEditOpen(true);
  }

  async function handleCopyPromoText() {
    if (!post) return;
    const c = getCategoryDisplay(post.category, post.customCategory);
    const placeTag = post.isOnline ? "🌐 線上組隊" : `📍 ${post.city}`;
    const url = `${window.location.origin}/squad/${post.id}`;
    const spotsLeft = Math.max(0, post.maxMembers - post.memberCount);
    const promo = [
      `【Taiwan+1 揪團找伴 +1】`,
      `${placeTag}｜${c.emoji} ${c.label}`,
      `📌 ${post.title}`,
      spotsLeft > 0 ? `🔥 目前還缺 ${spotsLeft} 位夥伴！` : `✨ 一起來逛逛吧！`,
      `👉 點連結登入看完整時間地點並一鍵 +1：`,
      url,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(promo);
      setPromoCopied(true);
      setTimeout(() => setPromoCopied(false), 2500);
    } catch {
      alert("複製失敗，請手動複製網址");
    }
  }

  function toIcsTimestamp(d: Date) {
    return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function getGoogleCalendarUrl(p: SquadDetail) {
    const start = new Date(p.startTime);
    const end = new Date(start.getTime() + (p.durationMinutes || 120) * 60 * 1000);
    const dates = `${toIcsTimestamp(start)}/${toIcsTimestamp(end)}`;
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `【Taiwan+1】${p.title}`,
      dates,
      location: p.isOnline ? `線上：${p.locationDetail}` : `${p.city} ${p.district} ${p.locationDetail}`,
      details: `${p.description}\n\n查看詳情：${typeof window !== "undefined" ? window.location.href : ""}`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function downloadIcsFile(p: SquadDetail) {
    const start = new Date(p.startTime);
    const end = new Date(start.getTime() + (p.durationMinutes || 120) * 60 * 1000);
    const loc = p.isOnline
      ? `線上：${p.locationDetail}`
      : `${p.city}${p.district ? " " + p.district : ""} ${p.locationDetail}`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//TaiwanPlus1//Squad//ZH",
      "BEGIN:VEVENT",
      `UID:${p.id}@taiwanplus1`,
      `DTSTAMP:${toIcsTimestamp(new Date())}`,
      `DTSTART:${toIcsTimestamp(start)}`,
      `DTEND:${toIcsTimestamp(end)}`,
      `SUMMARY:【Taiwan+1】${p.title.replace(/\n/g, " ")}`,
      `LOCATION:${loc.replace(/\n/g, " ")}`,
      `DESCRIPTION:${p.description.replace(/\n/g, "\\n")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taiwan-plus-one-${p.id.slice(0, 6)}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    setEditError("");
    if (editRecruitEnd && editStartTime && new Date(editRecruitEnd) > new Date(editStartTime)) {
      setEditError("徵求期截止時間不能晚於活動開始時間");
      return;
    }
    setEditSaving(true);
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          locationDetail: editLocation,
          googleMapsUrl: editMapsUrl,
          startTime: new Date(editStartTime).toISOString(),
          recruitEndTime: editRecruitEnd ? new Date(editRecruitEnd).toISOString() : null,
          durationMinutes: Number(editDuration),
          maxMembers: Number(editMaxMembers),
          costType: editCostType,
          vibeTags: editVibeTags.join(","),
          description: editDescription,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "更新失敗");
        return;
      }
      setEditOpen(false);
      await loadPost();
    } finally {
      setEditSaving(false);
    }
  }

  async function handleRemoveMember(memberId: string, name: string) {
    if (!confirm(`確定要將「${name}」移出此次隊伍嗎？`)) return;
    const res = await fetch(`/api/posts/${id}/members/${memberId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadPost();
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "移除失敗");
    }
  }

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    setReporting(true);
    try {
      const res = await fetch(`/api/posts/${id}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reportReason, detail: reportDetail }),
      });
      const data = await res.json();
      if (res.ok) {
        setReportedDone(true);
        setReportDetail("");
        setTimeout(() => {
          setReportOpen(false);
          setReportedDone(false);
        }, 1600);
      } else {
        alert(data.error || "檢舉失敗");
      }
    } finally {
      setReporting(false);
    }
  }

  if (loading) {
    return (
      <main className="p-4 space-y-4">
        <div className="h-10 w-32 bg-stone-200 rounded-xl animate-pulse" />
        <div className="h-44 bg-white rounded-3xl border border-stone-200 animate-pulse" />
      </main>
    );
  }

  // Locked Guest View (still allows Like, Bookmark, Share!)
  if (lockedPost) {
    const cat = getCategoryDisplay(lockedPost.category, lockedPost.customCategory);
    return (
      <main className="min-h-screen p-4">
        <button
          onClick={() => router.push("/")}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-600 mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> 返回探索大廳
        </button>

        <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-black text-stone-950 ${
                lockedPost.isOnline ? "bg-violet-300" : "bg-orange-300"
              }`}
            >
              {lockedPost.isOnline ? "🌐 線上組隊" : `📍 實體 · ${lockedPost.city}`}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${cat.badgeClass}`}>
              {cat.emoji} {cat.label}
            </span>
          </div>
          <h1 className="text-xl font-black text-stone-900">{lockedPost.title}</h1>

          <ReactionBar
            postId={lockedPost.id}
            title={lockedPost.title}
            initialLikeCount={lockedPost.likeCount}
            initialBookmarkCount={lockedPost.bookmarkCount}
            initialLiked={lockedPost.isLiked}
            initialBookmarked={lockedPost.isBookmarked}
          />

          <div className="p-5 rounded-2xl bg-orange-50/70 border border-orange-200/80 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white text-orange-500 flex items-center justify-center mx-auto shadow-xs">
              <Lock className="w-6 h-6" />
            </div>
            <div className="font-bold text-stone-800 text-sm">
              此揪團的發文者、時間、地點與活動內容僅限會員查看
            </div>
            <p className="text-xs text-stone-500">
              使用 Google 或 LINE 帳號登入即可立即解鎖並按 +1 加入團內聊天室！
            </p>
            <button
              onClick={() => setLoginModalOpen(true)}
              className={`btn-3d w-full py-3.5 rounded-2xl text-stone-950 font-black text-sm ${
                lockedPost.isOnline ? "bg-violet-400" : "bg-orange-400"
              }`}
            >
              登入後看內容、自由報名+1、追蹤主揪
            </button>
          </div>
        </div>

        <LoginPromptModal
          open={loginModalOpen}
          onClose={() => setLoginModalOpen(false)}
          callbackUrl={`/squad/${id}`}
        />
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="p-6 text-center space-y-3">
        <p className="font-bold text-stone-700">{error || "找不到揪團"}</p>
        <Link href="/" className="inline-block text-sm font-bold text-orange-600">
          返回首頁
        </Link>
      </main>
    );
  }

  const cat = getCategoryDisplay(post.category, post.customCategory);
  const isFull = post.memberCount >= post.maxMembers;
  const mapsUrl = !post.isOnline
    ? buildGoogleMapsLink(
        post.googleMapsUrl,
        post.locationDetail,
        post.city,
        post.district,
        post.latitude,
        post.longitude
      )
    : "";

  return (
    <main className="min-h-screen pb-10">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/70 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-stone-100 text-stone-700"
          aria-label="返回"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-black text-stone-800">揪團詳情</span>
        {!post.isHost ? (
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="btn-3d-sm px-2.5 py-1.5 rounded-xl bg-white text-stone-600 hover:text-rose-600 text-xs font-black flex items-center gap-1"
            aria-label="檢舉此揪團"
          >
            <Flag className="w-3.5 h-3.5" />
            檢舉
          </button>
        ) : (
          <div className="w-9" />
        )}
      </header>

      <div className="p-4 space-y-4">
        {/* Main Squad Card */}
        <section
          className={`p-5 rounded-3xl bg-white border border-stone-200/80 border-t-4 ${
            post.isOnline ? "border-t-violet-600" : "border-t-orange-500"
          } shadow-xs space-y-4`}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-black text-stone-950 ${
                  post.isOnline ? "bg-violet-300" : "bg-orange-300"
                }`}
              >
                {post.isOnline
                  ? "🌐 線上組隊"
                  : `📍 實體 · ${post.city}${post.district ? ` ${post.district}` : ""}`}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${cat.badgeClass}`}>
                {cat.emoji} {cat.label}
              </span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                post.isActivityEnded
                  ? "bg-stone-200 text-stone-600"
                  : post.isRecruitExpired
                  ? "bg-stone-200 text-stone-700"
                  : post.status === "CLOSED"
                  ? "bg-stone-200 text-stone-600"
                  : isFull
                  ? "bg-amber-100 text-amber-700"
                  : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {post.isActivityEnded
                ? "已結束"
                : post.isRecruitExpired
                ? "徵求截止"
                : post.status === "CLOSED"
                ? "已結團"
                : isFull
                ? "已額滿"
                : "招募中"}
            </span>
          </div>

          <h1 className="text-xl font-black text-stone-900 leading-snug">{post.title}</h1>

          {/* Like / Bookmark / Share */}
          <ReactionBar
            postId={post.id}
            title={post.title}
            initialLikeCount={post.likeCount}
            initialBookmarkCount={post.bookmarkCount}
            initialLiked={post.isLiked}
            initialBookmarked={post.isBookmarked}
          />

          {/* Author Row */}
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-stone-50">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                displayName={post.author.displayName}
                image={post.author.image}
                avatarColor={post.author.avatarColor}
                isAnonymous={post.author.isAnonymous}
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <span className="truncate">{post.author.displayName}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-orange-100 text-orange-700 font-bold shrink-0">
                    主揪
                  </span>
                </div>
                {post.author.bio && (
                  <p className="text-[11px] text-stone-500 truncate">{post.author.bio}</p>
                )}
              </div>
            </div>

            {post.author.id && !post.isHost && (
              <Link
                href={`/u/${post.author.id}`}
                className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:border-orange-300 shrink-0"
              >
                看專頁
              </Link>
            )}
          </div>

          {/* Two-Stage Timing & Google Maps Location */}
          <div className="space-y-2.5 text-sm text-stone-700 bg-stone-50/70 p-3.5 rounded-2xl border border-stone-100">
            {post.recruitEndTime && (
              <div className="flex items-start gap-2.5 pb-2 border-b border-stone-200/60">
                <CalendarClock
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    post.isOnline ? "text-violet-600" : "text-orange-500"
                  }`}
                />
                <div>
                  <div className="text-xs font-bold text-stone-600 flex items-center gap-1.5">
                    <span>徵求期</span>
                    {new Date(post.recruitEndTime).getTime() < Date.now() && (
                      <span className="px-1.5 py-0.5 rounded bg-stone-200 text-stone-700 text-[10px] font-black">
                        已過徵求期
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-stone-800 font-bold">
                    即日起徵求至 {formatDateTime(post.recruitEndTime)}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
              <div>
                <div className="font-black text-stone-900 flex items-center gap-2 flex-wrap">
                  <span>活動時間：{formatDateTime(post.startTime)}</span>
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-white border border-orange-200 text-orange-700 text-xs font-bold">
                    <Timer className="w-3 h-3" />
                    {formatDuration(post.durationMinutes)}
                  </span>
                </div>
                <div className="text-xs text-stone-500 mt-0.5">{post.timeFlexibility}</div>
              </div>
            </div>

            <div className="flex items-start justify-between gap-2 pt-1">
              <div className="flex items-start gap-2.5 min-w-0">
                {post.isOnline ? (
                  <Globe className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
                ) : (
                  <MapPin className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                )}
                <div className="font-medium text-stone-800 break-words">{post.locationDetail}</div>
              </div>
            </div>

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 w-full py-2.5 px-3 rounded-xl bg-white border border-sky-200 text-sky-700 hover:bg-sky-50 text-xs font-black flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                開啟 Google Maps 導航至集合地點
              </a>
            )}
          </div>

          {/* Description + Cost & Vibe Tags */}
          <div className="pt-1 space-y-2.5">
            {(post.costType || post.vibeTags) && (
              <div className="flex flex-wrap gap-1.5">
                {post.costType && (
                  <span className="px-2.5 py-1 rounded-xl bg-stone-100 text-stone-800 text-xs font-black">
                    💰 費用：{post.costType}
                  </span>
                )}
                {(post.vibeTags || "")
                  .split(",")
                  .filter(Boolean)
                  .map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-xl bg-stone-50 border border-stone-200 text-stone-700 text-xs font-bold"
                    >
                      #{tag}
                    </span>
                  ))}
              </div>
            )}
            <p className="text-sm text-stone-700 whitespace-pre-wrap leading-relaxed">
              {post.description}
            </p>
          </div>

          {/* Members Avatars */}
          <div className="pt-2 border-t border-stone-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-stone-600 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-orange-500" />
                目前組隊夥伴（{post.memberCount} / {post.maxMembers} 人）
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {post.members.map((m) => {
                const chip = (
                  <div className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold text-stone-700">
                    <Avatar
                      displayName={m.displayName}
                      image={m.image}
                      avatarColor={m.avatarColor}
                      isAnonymous={m.isAnonymous}
                      size="sm"
                    />
                    <span>{m.displayName}</span>
                    {m.isHost && <span className="text-[10px] text-orange-600">★</span>}
                    {post.isHost && !m.isHost && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveMember(m.id, m.displayName);
                        }}
                        className="ml-0.5 p-0.5 rounded-full bg-white border border-stone-300 text-stone-500 hover:text-rose-600 hover:border-rose-300"
                        title="移出隊伍"
                        aria-label={`移出 ${m.displayName}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
                return m.userId && !m.isSelf ? (
                  <Link key={m.id} href={`/u/${m.userId}`}>
                    {chip}
                  </Link>
                ) : (
                  <div key={m.id}>{chip}</div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          {post.isHost ? (
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleCopyPromoText}
                className={`btn-3d-sm w-full py-2.5 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 ${
                  post.isOnline ? "bg-violet-400 text-stone-950" : "bg-orange-400 text-stone-950"
                }`}
              >
                {promoCopied ? (
                  <>
                    <Check className="w-4 h-4" /> 已複製招募文！快貼去 LINE / Threads 揪人
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> 一鍵複製 LINE / Threads 招募文（不含私密地點）
                  </>
                )}
              </button>
              <div className="flex gap-2">
                <button
                  onClick={openEditModal}
                  className="btn-3d-sm px-3.5 py-2.5 rounded-2xl bg-white text-stone-800 text-xs font-black flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5 text-orange-500" /> 編輯
                </button>
                <button
                  onClick={handleToggleStatus}
                  className="btn-3d-sm flex-1 py-2.5 rounded-2xl bg-white text-stone-800 text-xs font-black flex items-center justify-center gap-1.5"
                >
                  {post.status === "CLOSED" ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-orange-500" /> 重新開放
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-stone-500" /> 提前結團
                    </>
                  )}
                </button>
                <button
                  onClick={handleDelete}
                  className="btn-3d-sm px-3.5 py-2.5 rounded-2xl bg-white text-rose-600 text-xs font-black flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> 刪除
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={handleToggleJoin}
              disabled={
                joinLoading ||
                (!post.isJoined &&
                  (isFull ||
                    post.status === "CLOSED" ||
                    post.isActivityEnded ||
                    post.isRecruitExpired))
              }
              className={`btn-3d-lg w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 disabled:opacity-50 ${
                post.isJoined
                  ? "bg-white hover:bg-stone-100 text-stone-900"
                  : post.isOnline
                  ? "bg-violet-400 hover:bg-violet-500 text-stone-950"
                  : "bg-orange-400 hover:bg-orange-500 text-stone-950"
              }`}
            >
              {post.isJoined ? (
                <>
                  <UserMinus className="w-4 h-4" />
                  {joinLoading ? "處理中..." : "已 +1 加入（點擊退出）"}
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  {joinLoading
                    ? "加入中..."
                    : post.isActivityEnded
                    ? "此活動已結束"
                    : post.isRecruitExpired
                    ? "徵求期已截止"
                    : post.status === "CLOSED"
                    ? "此團已結束"
                    : isFull
                    ? "人數已滿"
                    : "我要 +1 加入組隊！"}
                </>
              )}
            </button>
          )}

          {/* Add to Phone Calendar (for joined members & host to prevent no-shows!) */}
          {(post.isJoined || post.isHost) && !post.isActivityEnded && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={getGoogleCalendarUrl(post)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d-sm py-2.5 px-3 rounded-2xl bg-white text-stone-800 text-xs font-black flex items-center justify-center gap-1.5"
              >
                <CalendarPlus className="w-4 h-4 text-orange-500" />
                Google 行事曆
              </a>
              <button
                type="button"
                onClick={() => downloadIcsFile(post)}
                className="btn-3d-sm py-2.5 px-3 rounded-2xl bg-white text-stone-800 text-xs font-black flex items-center justify-center gap-1.5"
              >
                <CalendarPlus className="w-4 h-4 text-violet-600" />
                Apple / 手機行事曆
              </button>
            </div>
          )}

          {/* Permanent Legal Disclaimer Notice */}
          <p className="text-[11px] text-stone-500 bg-stone-50 border border-stone-200 rounded-2xl px-3.5 py-2.5 leading-relaxed">
            ⚖️ {LEGAL_DISCLAIMER_SHORT}
          </p>
        </section>

        {/* Tabs: Squad Chat Room vs Public Comments */}
        <section className="rounded-3xl bg-white border border-stone-200/80 shadow-xs overflow-hidden">
          <div className="grid grid-cols-2 border-b border-stone-100">
            <button
              onClick={() => setActiveTab("chat")}
              className={`py-3.5 text-xs font-black flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                activeTab === "chat"
                  ? "border-orange-500 text-orange-600 bg-orange-50/40"
                  : "border-transparent text-stone-500"
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              團內專屬聊天室
            </button>
            <button
              onClick={() => setActiveTab("comments")}
              className={`py-3.5 text-xs font-black flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                activeTab === "comments"
                  ? "border-orange-500 text-orange-600 bg-orange-50/40"
                  : "border-transparent text-stone-500"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              公開問答 ({post.comments.length})
            </button>
          </div>

          {activeTab === "chat" ? (
            post.isJoined || post.isHost ? (
              <div className="flex flex-col">
                <div className="px-4 py-2 bg-stone-50 text-[11px] text-stone-700 font-bold border-b border-stone-200">
                  {post.isChatReadOnly
                    ? "🔒 活動結束已超過 7 天，聊天室已轉為唯讀紀念紀錄。喜歡這次的夥伴可以點擊上方頭像追蹤喔！"
                    : post.isActivityEnded
                    ? "🎉 活動已結束！聊天室仍開放 7 天互動，快跟大家道謝或互相追蹤吧～"
                    : "💬 僅限同團夥伴可見。不用急著交換私人 LINE，先在這裡輕鬆當點頭之交聊聊吧！"}
                </div>

                <div className="p-4 space-y-3 max-h-96 overflow-y-auto bg-stone-50/50">
                  {messages.length === 0 ? (
                    <p className="text-center text-xs text-stone-400 py-8">
                      還沒有訊息，打聲招呼吧 👋
                    </p>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex gap-2 ${m.isSelf ? "flex-row-reverse" : "flex-row"}`}
                      >
                        <Avatar
                          displayName={m.sender.displayName}
                          image={m.sender.image}
                          avatarColor={m.sender.avatarColor}
                          isAnonymous={m.sender.isAnonymous}
                          size="sm"
                        />
                        <div
                          className={`max-w-[75%] flex flex-col ${
                            m.isSelf ? "items-end" : "items-start"
                          }`}
                        >
                          <div className="text-[10px] text-stone-500 mb-0.5 px-1">
                            {m.sender.displayName} {m.isHost ? "(主揪)" : ""}
                          </div>
                          <div
                            className={`px-3.5 py-2 rounded-2xl text-sm leading-relaxed break-words ${
                              m.isSelf
                                ? post.isOnline
                                  ? "bg-violet-300 text-stone-950 font-medium rounded-tr-sm"
                                  : "bg-orange-300 text-stone-950 font-medium rounded-tr-sm"
                                : "bg-white border border-stone-200 text-stone-800 rounded-tl-sm"
                            }`}
                          >
                            {m.content}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>

                {post.isChatReadOnly ? (
                  <div className="p-3 bg-stone-50 border-t border-stone-200 text-center text-xs font-bold text-stone-500">
                    聊天室已結束互動（活動結束後 7 天唯讀保存）
                  </div>
                ) : (
                  <form
                    onSubmit={handleSendChat}
                    className="p-3 bg-white border-t border-stone-100 flex gap-2"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="輸入團內訊息..."
                      maxLength={500}
                      className="flex-1 px-3.5 py-2.5 rounded-2xl bg-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || sendingChat}
                      className={`btn-3d-sm px-4 py-2.5 rounded-2xl text-stone-950 font-black text-sm disabled:opacity-50 ${
                        post.isOnline ? "bg-violet-400" : "bg-orange-400"
                      }`}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="p-8 text-center space-y-2">
                <Lock className="w-7 h-7 text-stone-400 mx-auto" />
                <div className="text-sm font-bold text-stone-700">
                  按下「我要 +1 加入組隊」立即解鎖團內聊天室
                </div>
                <p className="text-xs text-stone-500">
                  在 App 裡就能直接與主揪和團員聯絡，不需先給私人聯絡方式！
                </p>
              </div>
            )
          ) : (
            <div className="p-4 space-y-4">
              {post.comments.length === 0 ? (
                <p className="text-center text-xs text-stone-400 py-6">
                  還沒有人提問，有問題想先確認可以留言問主揪喔！
                </p>
              ) : (
                <div className="space-y-3">
                  {post.comments.map((c) => (
                    <div key={c.id} className="flex gap-2.5">
                      <Avatar
                        displayName={c.author.displayName}
                        image={c.author.image}
                        avatarColor={c.author.avatarColor}
                        isAnonymous={c.author.isAnonymous}
                        size="sm"
                      />
                      <div className="flex-1 bg-stone-50 rounded-2xl p-3">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                          <span>{c.author.displayName}</span>
                          {c.isHost && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-orange-100 text-orange-700">
                              主揪
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-stone-700 mt-1">{c.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSendComment} className="flex gap-2 pt-2 border-t border-stone-100">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="想問主揪什麼問題？"
                  maxLength={300}
                  className="flex-1 px-3.5 py-2.5 rounded-2xl bg-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                <button
                  type="submit"
                  disabled={!commentInput.trim() || sendingComment}
                  className={`btn-3d-sm px-4 py-2.5 rounded-2xl text-stone-950 font-black text-xs disabled:opacity-50 ${
                    post.isOnline ? "bg-violet-400" : "bg-orange-400"
                  }`}
                >
                  留言
                </button>
              </form>
            </div>
          )}
        </section>

        <AdBanner
          slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_DETAIL}
          label="揪團詳情頁廣告版位（支持 Taiwan+1 永久免費使用）"
        />
      </div>

      {/* Host Edit Squad Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border-2 border-stone-200 space-y-3.5 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-stone-800 flex items-center gap-1.5">
                <Pencil className="w-4 h-4 text-orange-500" />
                編輯揪團資訊
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="btn-3d-sm p-1.5 rounded-xl bg-white text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {editError}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">揪團標題</label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={60}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">徵求期截止時間</label>
                <input
                  type="datetime-local"
                  value={editRecruitEnd}
                  onChange={(e) => setEditRecruitEnd(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">活動開始時間</label>
                <input
                  type="datetime-local"
                  required
                  value={editStartTime}
                  onChange={(e) => setEditStartTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">預計時長</label>
                <select
                  value={editDuration}
                  onChange={(e) => setEditDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold"
                >
                  {DURATION_OPTIONS.map((d) => (
                    <option key={d.minutes} value={d.minutes}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">人數上限</label>
                <select
                  value={editMaxMembers}
                  onChange={(e) => setEditMaxMembers(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs font-bold"
                >
                  {[2, 3, 4, 5, 6, 8, 10, 12, 16, 20].map((n) => (
                    <option key={n} value={n} disabled={n < post.memberCount}>
                      {n} 人
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">
                {post.isOnline ? "線上方式 / 平台" : "集合地點"}
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-sm"
              />
            </div>

            {!post.isOnline && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">Google Maps 連結（選填）</label>
                <input
                  type="url"
                  value={editMapsUrl}
                  onChange={(e) => setEditMapsUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">💰 費用方式</label>
              <div className="flex flex-wrap gap-1.5">
                {COST_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setEditCostType(opt)}
                    className={`px-2.5 py-1 rounded-xl border text-[11px] font-black ${
                      editCostType === opt
                        ? post.isOnline
                          ? "bg-violet-400 text-stone-950 border-stone-900"
                          : "bg-orange-400 text-stone-950 border-stone-900"
                        : "bg-white text-stone-700 border-stone-300"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">🏷️ 氣氛與友善標籤</label>
              <div className="flex flex-wrap gap-1.5">
                {VIBE_TAG_OPTIONS.map((tag) => {
                  const active = editVibeTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setEditVibeTags((prev) =>
                          prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                        )
                      }
                      className={`px-2.5 py-1 rounded-xl border text-[11px] font-black ${
                        active
                          ? post.isOnline
                            ? "bg-violet-400 text-stone-950 border-stone-900"
                            : "bg-orange-400 text-stone-950 border-stone-900"
                          : "bg-white text-stone-700 border-stone-300"
                      }`}
                    >
                      {active ? `✓ ${tag}` : tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">活動說明</label>
              <textarea
                rows={3}
                required
                minLength={5}
                maxLength={1000}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={editSaving}
              className={`btn-3d w-full py-3 rounded-2xl text-stone-950 font-black text-sm disabled:opacity-60 ${
                post.isOnline ? "bg-violet-400" : "bg-orange-400"
              }`}
            >
              {editSaving ? "儲存中..." : "儲存變更"}
            </button>
          </form>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border-2 border-stone-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-stone-800 flex items-center gap-2">
                <Flag className="w-5 h-5 text-orange-500" />
                檢舉此揪團
              </h2>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="btn-3d-sm p-1.5 rounded-xl bg-white text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {reportedDone ? (
              <div className="py-6 text-center space-y-2">
                <div className="text-3xl">🛡️</div>
                <p className="font-black text-stone-800">已收到你的檢舉！</p>
                <p className="text-xs text-stone-500">感謝你協助維護台灣友善的揪團環境。</p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {[
                    { id: "spam", label: "廣告推銷／商業拉客" },
                    { id: "fake", label: "疑似詐騙／假活動" },
                    { id: "harassment", label: "騷擾或不當言論" },
                    { id: "unsafe", label: "地點或活動有安全疑慮" },
                    { id: "other", label: "其他違規原因" },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 cursor-pointer text-xs font-bold ${
                        reportReason === opt.id
                          ? "border-orange-500 bg-orange-50 text-stone-900"
                          : "border-stone-200 bg-white text-stone-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="reportReason"
                        value={opt.id}
                        checked={reportReason === opt.id}
                        onChange={() =>
                          setReportReason(
                            opt.id as "spam" | "harassment" | "fake" | "unsafe" | "other"
                          )
                        }
                        className="accent-orange-500"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>

                <textarea
                  rows={2}
                  maxLength={300}
                  value={reportDetail}
                  onChange={(e) => setReportDetail(e.target.value)}
                  placeholder="補充說明（選填）..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-orange-400"
                />

                <button
                  type="submit"
                  disabled={reporting}
                  className="btn-3d w-full py-3 rounded-2xl bg-orange-400 text-stone-950 font-black text-sm disabled:opacity-60"
                >
                  {reporting ? "送出中..." : "送出檢舉"}
                </button>
              </>
            )}
          </form>
        </div>
      )}
    </main>
  );
}
