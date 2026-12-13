"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Timer, Check } from "lucide-react";

export type DurationFilterValue = "all" | "short" | "medium" | "long" | "one_day" | "multi_day";

const DURATION_FILTER_OPTIONS: Array<{
  id: DurationFilterValue;
  label: string;
  sub: string;
}> = [
  { id: "short", label: "⚡ 1 小時內", sub: "輕鬆快閃" },
  { id: "medium", label: "☕ 1 ~ 3 小時", sub: "最熱門時長" },
  { id: "long", label: "🌤️ 3 ~ 6 小時", sub: "半天行程" },
  { id: "one_day", label: "🚗 一日（旅遊）", sub: "整天輕旅行" },
  { id: "multi_day", label: "🧳 多日（旅遊）", sub: "兩天一夜以上" },
];

interface DurationAccordionPickerProps {
  value: DurationFilterValue;
  onChange: (value: DurationFilterValue) => void;
  theme?: "orange" | "violet";
}

export function DurationAccordionPicker({
  value,
  onChange,
  theme = "orange",
}: DurationAccordionPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = DURATION_FILTER_OPTIONS.find((o) => o.id === value);

  const activeBg =
    theme === "violet"
      ? "bg-violet-400 text-stone-950"
      : "bg-orange-400 text-stone-950";
  const panelBg =
    theme === "violet"
      ? "bg-violet-50/40 border-violet-600"
      : "bg-orange-50/40 border-orange-500";

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`btn-3d w-full px-4 py-3.5 rounded-2xl font-black text-sm flex items-center justify-between gap-2 ${
          selected ? activeBg : "bg-white text-stone-900"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Timer className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {selected ? `活動時長：${selected.label}` : "依活動時長篩選（點擊展開選擇）"}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black shrink-0 ${
            selected ? "bg-white text-stone-800" : "bg-stone-100 text-stone-700 border border-stone-300"
          }`}
        >
          {open ? (
            <>
              收起 <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              展開 <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </span>
      </button>

      {open && (
        <div className={`p-3.5 rounded-3xl bg-white border-2 ${panelBg} shadow-lg space-y-2.5`}>
          <button
            type="button"
            onClick={() => {
              onChange("all");
              setOpen(false);
            }}
            className={`btn-3d-sm w-full py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
              value === "all" ? "bg-stone-200 text-stone-800" : "bg-white text-stone-700"
            }`}
          >
            {value === "all" && <Check className="w-3.5 h-3.5" />}
            ✨ 不限時長（全部顯示）
          </button>

          <div className="grid grid-cols-2 gap-2">
            {DURATION_FILTER_OPTIONS.map((opt) => {
              const isActive = value === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChange(opt.id);
                    setOpen(false);
                  }}
                  className={`btn-3d-sm py-3 px-3 rounded-xl text-left ${
                    isActive ? activeBg : "bg-white text-stone-900 hover:bg-stone-50"
                  }`}
                >
                  <div className="text-xs font-black">{opt.label}</div>
                  <div
                    className={`text-[10px] font-bold mt-0.5 ${
                      isActive ? "text-stone-800" : "text-stone-500"
                    }`}
                  >
                    {opt.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
