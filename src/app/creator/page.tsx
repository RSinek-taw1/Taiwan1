"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  Send,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Share2,
} from "lucide-react";
import { BRAND } from "@/lib/petConstants";
import { SiteFooter } from "@/components/SiteFooter";

export default function CreatorPage() {
  const [senderName, setSenderName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) {
      setError("請輸入想給站長馬吉的話！");
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: senderName.trim() || "熱心飼主",
          contactInfo: contactInfo.trim(),
          content: content.trim(),
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "送出失敗");
      }
      setSent(true);
      setContent("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "送出失敗，請稍後再試");
    } finally {
      setSending(false);
    }
  }

  async function handleShare() {
    const text = `${BRAND.shareMessage}\n${window.location.origin}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: BRAND.name,
          text: BRAND.shareMessage,
          url: window.location.origin,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      alert("已複製分享訊息與網址！歡迎傳給更多愛毛孩的朋友 🐾");
    } catch {
      alert(text);
    }
  }

  return (
    <main className="min-h-screen px-4 pt-4 pb-10 space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-black text-stone-800 hover:text-orange-600"
        >
          <ArrowLeft className="w-4 h-4" />
          回總站首頁
        </Link>
        <button
          onClick={handleShare}
          className="btn-3d-sm bg-amber-300 text-stone-950 text-xs font-black px-3 py-1.5 rounded-xl inline-flex items-center gap-1"
        >
          <Share2 className="w-3.5 h-3.5" />
          分享給愛狗朋友
        </button>
      </div>

      {/* 站長馬吉大圖卡片 */}
      <section className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_5px_0_0_#1c1917] p-5 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-black text-stone-900">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          台灣寵物終身陪伴總站 · 靈魂站長
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="w-[56%] max-w-[220px] aspect-square rounded-full overflow-hidden border-[3px] border-stone-900 shadow-[0_6px_0_0_#1c1917] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND.logoPhoto}
              alt={`${BRAND.name} 官方 Logo`}
              className="w-full h-full object-cover scale-105"
            />
          </div>

          <div className="w-[62%] max-w-[240px] aspect-[4/5] rounded-3xl overflow-hidden border-[3px] border-stone-900 shadow-[0_6px_0_0_#1c1917] bg-amber-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND.directorPhoto}
              alt={`站長${BRAND.directorName}`}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-black text-stone-950">
            站長 {BRAND.directorName} 🐾
          </h1>
          <p className="text-sm font-bold text-orange-700">
            {BRAND.subtitle}
          </p>
        </div>

        <div className="bg-[#FAF6F0] rounded-2xl border border-stone-200 p-4 text-left text-sm text-stone-700 leading-relaxed space-y-2">
          <p>
            毛孩的一生只有短短十幾年，但牠們把全部的愛都給了我們。
          </p>
          <p>
            成立<strong>「{BRAND.name}」</strong>的初衷很簡單：希望不管你是臨時加班需要同區鄰居幫忙遛狗餵飯、遇到緊急走失需要大家一起 SOS 協尋、想記錄毛孩每天成長與變老的樣子，或是送走寶貝後想找一個溫暖的地方跟牠說說話——這裡永遠有一群同樣深愛毛孩的台灣飼主陪著你。
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Link
            href="/profile"
            className="btn-3d-sm bg-orange-400 text-stone-950 py-2.5 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            申請成為認證良人
          </Link>
          <Link
            href="/resources?tab=MERCH"
            className="btn-3d-sm bg-rose-300 text-stone-950 py-2.5 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5"
          >
            <Heart className="w-4 h-4" />
            支持公益狗狗周邊
          </Link>
        </div>
      </section>

      {/* 私信站長馬吉 */}
      <section className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_5px_0_0_#1c1917] p-5 space-y-3">
        <h2 className="text-base font-black text-stone-950 flex items-center gap-2">
          <Send className="w-4 h-4 text-orange-600" />
          私信給站長馬吉（功能許願／公益團體合作／建議回報）
        </h2>

        {sent ? (
          <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="text-sm font-black text-emerald-900">
              站長馬吉收到你的訊息囉！感謝你一起守護台灣毛孩 🐾
            </p>
            <button
              onClick={() => setSent(false)}
              className="text-xs font-bold text-emerald-700 underline"
            >
              再寫一封信
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-extrabold text-stone-700 mb-1">
                你的稱呼（選填）
              </label>
              <input
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="例如：大安區柴犬拔拔"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium focus:border-stone-900 focus:outline-none bg-[#FAF6F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-stone-700 mb-1">
                聯絡方式（LINE / Email，選填）
              </label>
              <input
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="若需要回覆請留下聯絡方式"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium focus:border-stone-900 focus:outline-none bg-[#FAF6F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-stone-700 mb-1">
                想對馬吉說的話 *
              </label>
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="歡迎推薦優質動物醫院、動保公益團體合作義賣、或任何想增加的功能！"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium focus:border-stone-900 focus:outline-none bg-[#FAF6F0]"
              />
            </div>
            {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
            <button
              type="submit"
              disabled={sending}
              className="btn-3d w-full bg-orange-400 text-stone-950 font-black py-3 rounded-2xl text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {sending ? "傳送中…" : "送出給站長馬吉"}
            </button>
          </form>
        )}
      </section>

      <SiteFooter />
    </main>
  );
}
