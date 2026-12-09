"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, LayoutGrid, Check } from "lucide-react";
import { CATEGORY_GROUPS, CATEGORY_MAP } from "@/lib/constants";

interface CategoryAccordionPickerProps {
  value: string;
  onChange: (categoryId: string) => void;
  allowAll?: boolean;
  defaultOpen?: boolean;
}

export function CategoryAccordionPicker({
  value,
  onChange,
  allowAll = true,
  defaultOpen = false,
}: CategoryAccordionPickerProps) {
  const [open, setOpen] = useState(defaultOpen);
  const selected = value !== "all" ? CATEGORY_MAP[value] : null;

  return (
    <div className="space-y-2">
      {/* High-contrast Expand Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full px-4 py-3 rounded-2xl border-2 font-black text-sm flex items-center justify-between gap-2 shadow-sm transition-all active:scale-[0.99] ${
          selected
            ? "bg-stone-900 text-white border-stone-900"
            : open
            ? "bg-orange-50 text-orange-950 border-orange-500"
            : "bg-white text-stone-900 border-stone-800 hover:bg-stone-50"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <LayoutGrid className={`w-4 h-4 shrink-0 ${selected ? "text-orange-400" : "text-orange-600"}`} />
          <span className="truncate">
            {selected ? `活動類別：${selected.emoji} ${selected.label}` : "全部活動類別（點擊展開選擇）"}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black shrink-0 ${
            selected
              ? "bg-orange-500 text-white"
              : "bg-stone-900 text-white"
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

      {/* Expandable Grouped Panel */}
      {open && (
        <div className="p-3.5 rounded-3xl bg-white border-2 border-stone-800 shadow-lg space-y-3.5 animate-in fade-in slide-in-from-top-2 duration-150">
          {allowAll && (
            <button
              type="button"
              onClick={() => {
                onChange("all");
                setOpen(false);
              }}
              className={`w-full py-2.5 px-3 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
                value === "all"
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-stone-100 text-stone-900 border-stone-300 hover:border-stone-500"
              }`}
            >
              {value === "all" && <Check className="w-3.5 h-3.5 text-orange-400" />}
              ✨ 顯示全部活動類別（不限）
            </button>
          )}

          {CATEGORY_GROUPS.map((group) => (
            <div key={group.id} className="space-y-2">
              <div
                className={`px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 ${group.headerClass}`}
              >
                <span>{group.emoji}</span>
                <span>{group.title}</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {group.items.map((item) => {
                  const isActive = value === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onChange(item.id);
                        setOpen(false);
                      }}
                      className={`py-2.5 px-2 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1 transition-all active:scale-95 ${
                        isActive
                          ? "bg-orange-500 text-white border-orange-600 shadow-sm"
                          : "bg-stone-50 text-stone-900 border-stone-300 hover:border-stone-800 hover:bg-white"
                      }`}
                    >
                      <span>{item.emoji}</span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
