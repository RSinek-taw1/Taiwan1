"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, LayoutGrid, Check, MapPin, Globe } from "lucide-react";
import { CATEGORY_GROUPS, CATEGORY_MAP } from "@/lib/constants";

interface CategoryAccordionPickerProps {
  value: string;
  onChange: (categoryId: string) => void;
  onModeChange?: (mode: "offline" | "online" | "all") => void;
  initialMode?: "all" | "offline" | "online";
  allowAll?: boolean;
  defaultOpen?: boolean;
}

export function CategoryAccordionPicker({
  value,
  onChange,
  onModeChange,
  initialMode = "all",
  allowAll = true,
  defaultOpen = false,
}: CategoryAccordionPickerProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState<"offline" | "online" | null>(
    initialMode === "offline" || initialMode === "online" ? initialMode : null
  );

  const selected = value !== "all" ? CATEGORY_MAP[value] : null;
  const offlineGroups = CATEGORY_GROUPS.filter((g) => g.id !== "online_other");
  const onlineGroup = CATEGORY_GROUPS.find((g) => g.id === "online_other");

  function handleToggleOpen() {
    setOpen((prev) => {
      const next = !prev;
      if (next && initialMode === "all" && value === "all") {
        // Prompt user to choose Offline vs Online first!
        setActiveTab(null);
      } else if (next && initialMode !== "all") {
        setActiveTab(initialMode);
      }
      return next;
    });
  }

  function handleSelectTab(tab: "offline" | "online") {
    setActiveTab(tab);
    onModeChange?.(tab);
  }

  return (
    <div className="space-y-2.5">
      {/* High-contrast 3D Expand Toggle Button */}
      <button
        type="button"
        onClick={handleToggleOpen}
        className={`btn-3d w-full px-4 py-3.5 rounded-2xl font-black text-sm flex items-center justify-between gap-2 ${
          selected
            ? "bg-stone-900 text-white"
            : open
            ? "bg-orange-100 text-orange-950"
            : "bg-white text-stone-900"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <LayoutGrid className={`w-4 h-4 shrink-0 ${selected ? "text-orange-400" : "text-orange-600"}`} />
          <span className="truncate">
            {selected
              ? `活動類別：${selected.emoji} ${selected.label}`
              : "全部活動類別 · 點擊展開選擇線上/線下活動"}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black shrink-0 ${
            selected ? "bg-orange-500 text-white" : "bg-stone-900 text-white"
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

      {/* Expandable Panel: STEP 1 Choose Offline vs Online FIRST */}
      {open && (
        <div className="p-4 rounded-3xl bg-white border-2 border-stone-900 shadow-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="space-y-2">
            <div className="text-xs font-black text-stone-900 text-center">
              👇 第一步：請先選擇要找「線下實體」還是「線上組隊」
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectTab("offline")}
                className={`btn-3d py-4 px-3 rounded-2xl font-black text-sm flex flex-col items-center justify-center gap-1 ${
                  activeTab === "offline"
                    ? "bg-orange-500 text-white ring-2 ring-orange-300"
                    : "bg-orange-100 text-orange-950 hover:bg-orange-200"
                }`}
              >
                <MapPin className="w-5 h-5" />
                <span>📍 線下實體活動</span>
                <span className={`text-[10px] font-bold ${activeTab === "offline" ? "text-orange-100" : "text-orange-800"}`}>
                  戶外・室內運動・吃喝玩樂
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectTab("online")}
                className={`btn-3d py-4 px-3 rounded-2xl font-black text-sm flex flex-col items-center justify-center gap-1 ${
                  activeTab === "online"
                    ? "bg-violet-600 text-white ring-2 ring-violet-300"
                    : "bg-violet-100 text-violet-950 hover:bg-violet-200"
                }`}
              >
                <Globe className="w-5 h-5" />
                <span>🌐 線上組隊活動</span>
                <span className={`text-[10px] font-bold ${activeTab === "online" ? "text-violet-100" : "text-violet-800"}`}>
                  遊戲・直播・線上其它
                </span>
              </button>
            </div>
          </div>

          {/* Step 2: Show Sub-categories based on Offline vs Online */}
          {activeTab === "offline" && (
            <div className="p-3 rounded-2xl bg-orange-50/70 border-2 border-orange-400 space-y-3.5 animate-in fade-in duration-150">
              <div className="text-xs font-black text-orange-950 flex items-center justify-between">
                <span>📍 第二步：選擇線下實體活動類別</span>
                {allowAll && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("all");
                      onModeChange?.("offline");
                      setOpen(false);
                    }}
                    className="btn-3d-sm px-2.5 py-1 rounded-lg bg-orange-500 text-white text-[11px] font-black"
                  >
                    看全部線下
                  </button>
                )}
              </div>

              {offlineGroups.map((group) => (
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
                            onModeChange?.("offline");
                            onChange(item.id);
                            setOpen(false);
                          }}
                          className={`btn-3d-sm py-2.5 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 ${
                            isActive
                              ? "bg-orange-500 text-white"
                              : "bg-white text-stone-900 hover:bg-orange-100"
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

          {activeTab === "online" && onlineGroup && (
            <div className="p-3.5 rounded-2xl bg-violet-50/80 border-2 border-violet-500 space-y-3 animate-in fade-in duration-150">
              <div className="text-xs font-black text-violet-950 flex items-center justify-between">
                <span>🌐 第二步：選擇線上組隊類別</span>
                {allowAll && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("all");
                      onModeChange?.("online");
                      setOpen(false);
                    }}
                    className="btn-3d-sm px-2.5 py-1 rounded-lg bg-violet-600 text-white text-[11px] font-black"
                  >
                    看全部線上
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {onlineGroup.items.map((item) => {
                  const isActive = value === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onModeChange?.("online");
                        onChange(item.id);
                        setOpen(false);
                      }}
                      className={`btn-3d-sm py-3 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 ${
                        isActive
                          ? "bg-violet-600 text-white"
                          : "bg-white text-stone-900 hover:bg-violet-100"
                      }`}
                    >
                      <span>{item.emoji}</span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {allowAll && (
            <button
              type="button"
              onClick={() => {
                onChange("all");
                onModeChange?.("all");
                setActiveTab(null);
                setOpen(false);
              }}
              className={`btn-3d-sm w-full py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
                value === "all" && activeTab === null
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-900"
              }`}
            >
              {value === "all" && activeTab === null && (
                <Check className="w-3.5 h-3.5 text-orange-400" />
              )}
              ✨ 不分線上線下，顯示全部活動
            </button>
          )}
        </div>
      )}
    </div>
  );
}
