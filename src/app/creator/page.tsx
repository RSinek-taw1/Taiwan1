"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, CheckCircle2, Coffee, Sparkles, Mail } from "lucide-react";

export default function CreatorLogoPage() {
  const [senderName, setSenderName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const donateUrl = process.env.NEXT_PUBLIC_DONATE_URL || "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName, contactInfo, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "傳送失敗");
        return;
      }
      setSent(true);
      setContent("");
    } catch {
      setError("網路異常，請稍後再試");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf6f0] pb-20">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-stone-200 px-4 py-3 flex items-center gap-3">
        <Link
          href="/"
          className="btn-3d-sm p-2 rounded-xl bg-white text-stone-700"
          aria-label="返回首頁"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-base font-black text-stone-800">關於站長與聯絡我們</h1>
      </header>

      <div className="p-5 space-y-6">
        {/* Brand Logo & 2026 by 站長卡皮88 Hero Card */}
        <section className="p-6 rounded-3xl bg-white border-2 border-stone-200 shadow-xs text-center space-y-4">
          <div className="w-[60%] max-w-[260px] aspect-square mx-auto rounded-[2.25rem] overflow-hidden border-2 border-stone-300 shadow-xl bg-white flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/logo.png"
              alt="Taiwan+1 Logo"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-orange-400 text-stone-950 text-sm font-black shadow-xs">
              <Sparkles className="w-4 h-4" />
              2026by站長卡皮88
            </div>
            <h2 className="text-lg font-black text-stone-800 pt-1">
              台灣人揪團組隊交友萬用搜尋器
            </h2>
            <p className="text-xs text-stone-500 font-bold">
              全台灣24小時365天隨時隨地找伴+1，支持永久免費使用
            </p>
          </div>

          <p className="text-xs text-stone-600 leading-relaxed max-w-sm mx-auto bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
            嗨！我是<strong>站長卡皮88</strong> 🦫<br />
            做這個網站的初衷很簡單：希望全台灣每一個人在任何空下來的時刻，都能輕鬆找到陪你打球、吃飯、讀書、爬山、看電影或線上打遊戲的夥伴——沒有人應該一個人，一起終結孤單！
          </p>

          {donateUrl && (
            <a
              href={donateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 text-xs font-black"
            >
              <Coffee className="w-4 h-4" />
              請站長卡皮88喝杯咖啡，支持永久免費！
            </a>
          )}
        </section>

        {/* Private Message Form to 站長卡皮88 */}
        <section className="p-5 rounded-3xl bg-white border-2 border-stone-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-black text-stone-800 flex items-center gap-2">
              <Mail className="w-5 h-5 text-orange-500" />
              私信站長卡皮88
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              有任何功能許願、Bug 回報、合作提案，或只是想跟站長打聲招呼，都可以直接傳私信給我！
            </p>
          </div>

          {sent ? (
            <div className="p-6 rounded-2xl bg-orange-50 border-2 border-orange-200 text-center space-y-2">
              <CheckCircle2 className="w-9 h-9 text-orange-500 mx-auto" />
              <div className="text-sm font-black text-stone-800">私信已送達站長卡皮88！</div>
              <p className="text-xs text-stone-600">感謝你的回饋，我會盡快查看喔 🦫</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="btn-3d-sm mt-2 px-4 py-2 rounded-xl bg-white text-stone-800 text-xs font-black"
              >
                再寫一則私信
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {error && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-700">怎麼稱呼你（選填）</label>
                  <input
                    type="text"
                    maxLength={30}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="留空將自動帶入你的暱稱或匿名"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-orange-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-700">回覆聯絡方式（選填）</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="Email / LINE ID / IG（如需回覆）"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:border-orange-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">
                  想對站長卡皮88說的話 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  minLength={3}
                  maxLength={1000}
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="寫下你的建議、問題回報或想說的話..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm leading-relaxed focus:outline-none focus:border-orange-400"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="btn-3d w-full py-3.5 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {sending ? "傳送中..." : "傳送私信給站長卡皮88"}
              </button>
            </form>
          )}
        </section>

        <div className="text-center text-[11px] font-bold text-stone-400">
          © 2026 by 站長卡皮88 · Taiwan+1
        </div>
      </div>
    </main>
  );
}
