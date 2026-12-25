"use client";

import React from "react";

interface PageVisualHeroProps {
  imageSrc: string;
  imageAlt: string;
  badge: string;
  title: string;
  description: string;
  accentClass?: string;
  badgeClass?: string;
  compact?: boolean;
  rightSlot?: React.ReactNode;
}

/**
 * 全站統一的溫馨水彩繪本視覺導引卡片：
 * 讓使用者一進入任何功能頁或切換分頁，就能透過插畫一眼看懂「這頁是幹嘛的」。
 */
export function PageVisualHero({
  imageSrc,
  imageAlt,
  badge,
  title,
  description,
  accentClass = "from-[#FAF8F3] via-amber-50/70 to-orange-50/70",
  badgeClass = "bg-amber-200 text-stone-900",
  compact = false,
  rightSlot,
}: PageVisualHeroProps) {
  return (
    <section
      className={`rounded-3xl border-2 border-stone-900 bg-gradient-to-br ${accentClass} shadow-[0_4px_0_0_#1c1917] overflow-hidden`}
    >
      <div
        className={`flex items-center gap-3.5 ${
          compact ? "p-3" : "p-3.5 sm:p-4"
        }`}
      >
        {/* 左側溫馨水彩插畫相框 */}
        <div
          className={`relative shrink-0 rounded-2xl overflow-hidden border-2 border-stone-900 bg-[#FAF8F3] shadow-[0_3px_0_0_#1c1917] ${
            compact ? "w-20 h-20 sm:w-24 sm:h-24" : "w-24 h-24 sm:w-28 sm:h-28"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={imageAlt}
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* 右側一眼看懂的功能說明 */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full border border-stone-900/20 ${badgeClass}`}
            >
              {badge}
            </span>
            {rightSlot}
          </div>
          <h2 className="text-[15px] sm:text-base font-black text-[#2B2B2B] leading-snug">
            {title}
          </h2>
          <p className="text-xs font-bold text-stone-700 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
