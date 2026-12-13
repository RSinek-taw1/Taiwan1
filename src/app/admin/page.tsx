"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldAlert, EyeOff, RotateCcw, Trash2, RefreshCw, Mail } from "lucide-react";

interface ContactMsgItem {
  id: string;
  senderName: string;
  contactInfo: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

interface AdminReportItem {
  id: string;
  title: string;
  city: string;
  isOnline: boolean;
  status: string;
  description: string;
  createdAt: string;
  authorName: string;
  authorProvider: string;
  reports: Array<{
    id: string;
    reason: string;
    detail: string;
    reporterName: string;
    createdAt: string;
  }>;
}

const REASON_LABELS: Record<string, string> = {
  spam: "廣告推銷",
  fake: "疑似詐騙",
  harassment: "騷擾不當",
  unsafe: "安全疑慮",
  other: "其他違規",
};

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    hiddenPosts: 0,
    totalReports: 0,
    totalMessages: 0,
  });
  const [adminTab, setAdminTab] = useState<"reports" | "messages">("reports");
  const [items, setItems] = useState<AdminReportItem[]>([]);
  const [messages, setMessages] = useState<ContactMsgItem[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/reports");
      if (res.status === 401 || res.status === 403 || res.status === 404) {
        setUnauthorized(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "載入失敗");
        return;
      }
      setUnauthorized(false);
      setStats(data.stats);
      setItems(data.reportedPosts || []);
      setMessages(data.contactMessages || []);
    } catch {
      setError("載入失敗");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAction(postId: string, action: "hide" | "restore" | "delete") {
    if (action === "delete" && !confirm("確定要永久刪除這篇貼文？無法復原。")) return;
    setBusyId(postId);
    try {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, action }),
      });
      if (res.ok) {
        await loadData();
      }
    } finally {
      setBusyId(null);
    }
  }

  // Show a completely neutral 404 page to guests / non-admins without revealing any admin info
  if (!loading && unauthorized) {
    return (
      <main className="min-h-screen bg-[#faf6f0] flex items-center justify-center p-6">
        <div className="w-full max-w-sm p-7 rounded-3xl bg-white border-2 border-stone-200 text-center space-y-4 shadow-sm">
          <div className="text-4xl">🔍</div>
          <h1 className="text-lg font-black text-stone-900">找不到這個頁面</h1>
          <p className="text-xs text-stone-500 leading-relaxed">
            這個網址可能已經移除或不存在，回首頁看看全台最新的揪團活動吧！
          </p>
          <Link
            href="/"
            className="btn-3d inline-block px-6 py-3 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 text-xs font-black"
          >
            回到首頁
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf6f0] pb-16">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-stone-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link href="/" className="btn-3d-sm p-2 rounded-xl bg-white text-stone-700">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-base font-black text-stone-800 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-orange-500" />
            站長管理專區
          </h1>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="btn-3d-sm p-2 rounded-xl bg-white text-stone-700"
          aria-label="重新整理"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </header>

      <div className="p-4 space-y-5">
        {loading ? (
          <div className="h-40 rounded-3xl bg-white border-2 border-stone-200 animate-pulse" />
        ) : error ? (
          <div className="p-6 rounded-3xl bg-white border-2 border-stone-200 text-center space-y-3">
            <p className="font-black text-stone-800 text-sm">{error}</p>
            <Link href="/" className="btn-3d-sm inline-block px-4 py-2 rounded-xl bg-white text-stone-800 text-xs font-black">
              回首頁
            </Link>
          </div>
        ) : (
          <>
            {/* Site Stats */}
            <section className="grid grid-cols-4 gap-2">
              {[
                { label: "總會員", value: stats.totalUsers },
                { label: "總開團", value: stats.totalPosts },
                { label: "已下架", value: stats.hiddenPosts },
                { label: "檢舉數", value: stats.totalReports },
              ].map((s) => (
                <div
                  key={s.label}
                  className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-center"
                >
                  <div className="text-lg font-black text-stone-800">{s.value}</div>
                  <div className="text-[11px] font-bold text-stone-500">{s.label}</div>
                </div>
              ))}
            </section>

            {/* Tab Switcher: Reports vs Private Messages */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAdminTab("reports")}
                className={`btn-3d-sm py-2.5 rounded-2xl text-xs font-black ${
                  adminTab === "reports"
                    ? "bg-orange-400 text-stone-950"
                    : "bg-white text-stone-700"
                }`}
              >
                🚩 檢舉審查 ({items.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminTab("messages")}
                className={`btn-3d-sm py-2.5 rounded-2xl text-xs font-black flex items-center justify-center gap-1 ${
                  adminTab === "messages"
                    ? "bg-violet-400 text-stone-950"
                    : "bg-white text-stone-700"
                }`}
              >
                <Mail className="w-3.5 h-3.5" /> 站長私信 ({messages.length})
              </button>
            </div>

            {adminTab === "messages" ? (
              <section className="space-y-3">
                <h2 className="text-xs font-black text-stone-600 px-1">
                  給站長卡皮88的私信（{messages.length}）
                </h2>
                {messages.length === 0 ? (
                  <div className="p-10 rounded-3xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-500">
                    目前還沒有收到私信
                  </div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className="p-4 rounded-3xl bg-white border-2 border-stone-200 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-black text-stone-800">{m.senderName}</span>
                        <span className="text-[11px] text-stone-400">
                          {new Date(m.createdAt).toLocaleString("zh-TW", {
                            month: "numeric",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      {m.contactInfo && (
                        <div className="text-[11px] font-bold text-orange-600">
                          聯絡方式：{m.contactInfo}
                        </div>
                      )}
                      <p className="text-xs text-stone-700 whitespace-pre-wrap leading-relaxed bg-stone-50 p-3 rounded-2xl">
                        {m.content}
                      </p>
                    </div>
                  ))
                )}
              </section>
            ) : (
            /* Reported / Hidden Queue */
            <section className="space-y-3">
              <h2 className="text-xs font-black text-stone-600 px-1">
                被檢舉或已下架的貼文（{items.length}）
              </h2>

              {loading ? (
                <div className="h-32 rounded-3xl bg-stone-100 animate-pulse" />
              ) : items.length === 0 ? (
                <div className="p-10 rounded-3xl bg-stone-50 border border-stone-200 text-center space-y-1">
                  <div className="text-2xl">✨</div>
                  <div className="text-sm font-black text-stone-800">目前沒有待處理的檢舉</div>
                  <div className="text-xs text-stone-500">社群環境很健康！</div>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-3xl bg-white border-2 border-stone-200 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                          item.status === "HIDDEN"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {item.status === "HIDDEN" ? "已自動/手動下架" : `狀態：${item.status}`}
                      </span>
                      <span className="text-[11px] font-bold text-stone-500">
                        主揪：{item.authorName} ({item.authorProvider})
                      </span>
                    </div>

                    <div>
                      <div className="text-sm font-black text-stone-900">{item.title}</div>
                      <p className="text-xs text-stone-600 mt-1 line-clamp-2">{item.description}</p>
                    </div>

                    {item.reports.length > 0 && (
                      <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
                        <div className="text-[11px] font-black text-stone-700">
                          檢舉明細（共 {item.reports.length} 筆）：
                        </div>
                        {item.reports.map((r) => (
                          <div key={r.id} className="text-[11px] text-stone-600">
                            • <strong>{REASON_LABELS[r.reason] || r.reason}</strong>
                            {r.detail ? `：「${r.detail}」` : ""}（{r.reporterName}）
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2 pt-1">
                      {item.status !== "HIDDEN" ? (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleAction(item.id, "hide")}
                          className="btn-3d-sm flex-1 py-2 rounded-xl bg-orange-400 text-stone-950 text-xs font-black flex items-center justify-center gap-1"
                        >
                          <EyeOff className="w-3.5 h-3.5" /> 下架隱藏
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleAction(item.id, "restore")}
                          className="btn-3d-sm flex-1 py-2 rounded-xl bg-white text-stone-800 text-xs font-black flex items-center justify-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-orange-500" /> 恢復上架
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleAction(item.id, "delete")}
                        className="btn-3d-sm px-3.5 py-2 rounded-xl bg-white text-rose-600 text-xs font-black flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> 刪除
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
