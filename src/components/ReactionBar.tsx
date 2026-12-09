"use client";

import { useState } from "react";
import { Heart, Bookmark, Share2, Check } from "lucide-react";
import { getOrCreateGuestId } from "@/lib/guestId";

interface ReactionBarProps {
  postId: string;
  title: string;
  initialLikeCount: number;
  initialBookmarkCount: number;
  initialLiked: boolean;
  initialBookmarked: boolean;
  compact?: boolean;
}

export function ReactionBar({
  postId,
  title,
  initialLikeCount,
  initialBookmarkCount,
  initialLiked,
  initialBookmarked,
  compact = false,
}: ReactionBarProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [bookmarkCount, setBookmarkCount] = useState(initialBookmarkCount);
  const [copied, setCopied] = useState(false);

  async function toggle(e: React.MouseEvent, type: "LIKE" | "BOOKMARK") {
    e.preventDefault();
    e.stopPropagation();

    const guestId = getOrCreateGuestId();
    if (type === "LIKE") {
      setLiked((v) => !v);
      setLikeCount((c) => c + (liked ? -1 : 1));
    } else {
      setBookmarked((v) => !v);
      setBookmarkCount((c) => c + (bookmarked ? -1 : 1));
    }

    try {
      const res = await fetch(`/api/posts/${postId}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, guestId }),
      });
      if (res.ok) {
        const data = await res.json();
        setLikeCount(data.likeCount);
        setBookmarkCount(data.bookmarkCount);
        if (type === "LIKE") setLiked(data.active);
        else setBookmarked(data.active);
      }
    } catch {
      // ignore network blip
    }
  }

  async function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/squad/${postId}`;
    const shareText = `【Taiwan+1 全台灣組隊搜尋器】${title}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareText, text: shareText, url });
        return;
      } catch {
        // cancelled
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }

  const btnBase = compact
    ? "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-black transition-all active:scale-95 shadow-2xs"
    : "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-xs font-black transition-all active:scale-95 shadow-2xs";

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={(e) => toggle(e, "LIKE")}
        className={`${btnBase} ${
          liked
            ? "bg-rose-600 text-white border-rose-700"
            : "bg-white text-stone-900 border-stone-800 hover:bg-rose-50"
        }`}
        aria-label="按讚"
      >
        <Heart className={`w-3.5 h-3.5 ${liked ? "fill-white text-white" : "text-rose-600"}`} />
        <span>{likeCount}</span>
      </button>

      <button
        type="button"
        onClick={(e) => toggle(e, "BOOKMARK")}
        className={`${btnBase} ${
          bookmarked
            ? "bg-amber-500 text-white border-amber-600"
            : "bg-white text-stone-900 border-stone-800 hover:bg-amber-50"
        }`}
        aria-label="收藏"
      >
        <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-white text-white" : "text-amber-600"}`} />
        {!compact && <span>{bookmarked ? "已收藏" : "收藏"}</span>}
        {compact && bookmarkCount > 0 && <span>{bookmarkCount}</span>}
      </button>

      <button
        type="button"
        onClick={handleShare}
        className={`${btnBase} bg-white text-stone-900 border-stone-800 hover:bg-sky-50`}
        aria-label="分享揪團"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-emerald-700">已複製</span>
          </>
        ) : (
          <>
            <Share2 className="w-3.5 h-3.5 text-sky-600" />
            {!compact && <span>分享</span>}
          </>
        )}
      </button>
    </div>
  );
}
