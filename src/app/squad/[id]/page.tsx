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
} from "lucide-react";
import { CATEGORY_MAP } from "@/lib/constants";
import { Avatar } from "@/components/Avatar";
import { LoginPromptModal } from "@/components/LoginPromptModal";

interface SquadDetail {
  id: string;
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
  isHost: boolean;
  isJoined: boolean;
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

export default function SquadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id || "");

  const [loading, setLoading] = useState(true);
  const [lockedPost, setLockedPost] = useState<{
    id: string;
    title: string;
    category: string;
    isOnline: boolean;
    city: string;
  } | null>(null);
  const [post, setPost] = useState<SquadDetail | null>(null);
  const [error, setError] = useState("");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<"chat" | "comments">("chat");
  const [joinLoading, setJoinLoading] = useState(false);

  // In-app Squad Chat
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Public Q&A comments
  const [commentInput, setCommentInput] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  const loadPost = useCallback(async () => {
    try {
      const res = await fetch(`/api/posts/${id}`);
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

  if (loading) {
    return (
      <main className="p-4 space-y-4">
        <div className="h-10 w-32 bg-stone-200 rounded-xl animate-pulse" />
        <div className="h-44 bg-white rounded-3xl border border-stone-200 animate-pulse" />
      </main>
    );
  }

  // Locked Guest View
  if (lockedPost) {
    const cat = CATEGORY_MAP[lockedPost.category] || CATEGORY_MAP.other;
    return (
      <main className="min-h-screen p-4">
        <button
          onClick={() => router.push("/")}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-600 mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> 返回探索大廳
        </button>

        <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${cat.badgeClass}`}>
              {cat.emoji} {cat.label}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 text-stone-700">
              {lockedPost.city}
            </span>
          </div>
          <h1 className="text-xl font-black text-stone-900">{lockedPost.title}</h1>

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
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold text-sm shadow-md"
            >
              立即登入解鎖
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

  const cat = CATEGORY_MAP[post.category] || CATEGORY_MAP.other;
  const formattedTime = new Date(post.startTime).toLocaleString("zh-TW", {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const isFull = post.memberCount >= post.maxMembers;

  return (
    <main className="min-h-screen pb-10">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/70 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-stone-100 text-stone-700"
          aria-label="返回"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-black text-stone-800">揪團詳情</span>
        <div className="w-9" />
      </header>

      <div className="p-4 space-y-4">
        {/* Main Squad Card */}
        <section className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${cat.badgeClass}`}>
                {cat.emoji} {cat.label}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 text-stone-700">
                {post.city} {post.district && !post.isOnline ? post.district : ""}
              </span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                post.status === "CLOSED"
                  ? "bg-stone-200 text-stone-600"
                  : isFull
                  ? "bg-amber-100 text-amber-700"
                  : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {post.status === "CLOSED" ? "已結團" : isFull ? "已額滿" : "招募中"}
            </span>
          </div>

          <h1 className="text-xl font-black text-stone-900 leading-snug">{post.title}</h1>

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

          {/* Time & Location */}
          <div className="space-y-2 text-sm text-stone-700">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
              <div>
                <div className="font-bold text-stone-900">{formattedTime}</div>
                <div className="text-xs text-stone-500">{post.timeFlexibility}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              {post.isOnline ? (
                <Globe className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
              ) : (
                <MapPin className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
              )}
              <div className="font-medium text-stone-800">{post.locationDetail}</div>
            </div>
          </div>

          {/* Description */}
          <div className="pt-2 border-t border-stone-100">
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
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleToggleStatus}
                className="flex-1 py-3 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                {post.status === "CLOSED" ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 重新開放招募
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-stone-600" /> 提前結束招募
                  </>
                )}
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold flex items-center gap-1"
              >
                <Trash2 className="w-4 h-4" /> 刪除
              </button>
            </div>
          ) : (
            <button
              onClick={handleToggleJoin}
              disabled={joinLoading || (!post.isJoined && (isFull || post.status === "CLOSED"))}
              className={`w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50 ${
                post.isJoined
                  ? "bg-stone-100 hover:bg-stone-200 text-stone-700"
                  : "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25"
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
                    : post.status === "CLOSED"
                    ? "此團已結束"
                    : isFull
                    ? "人數已滿"
                    : "我要 +1 加入組隊！"}
                </>
              )}
            </button>
          )}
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
                <div className="px-4 py-2 bg-emerald-50/70 text-[11px] text-emerald-800 font-medium border-b border-emerald-100">
                  💬 僅限同團夥伴可見。不用急著交換私人 LINE，先在這裡輕鬆當點頭之交聊聊吧！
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
                                ? "bg-orange-500 text-white rounded-tr-sm"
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
                    className="px-4 py-2.5 rounded-2xl bg-orange-500 text-white font-bold text-sm disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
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
                  className="px-4 py-2.5 rounded-2xl bg-stone-900 text-white font-bold text-xs disabled:opacity-50"
                >
                  留言
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
