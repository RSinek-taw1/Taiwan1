"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  X,
  ArrowLeft,
  Users,
  PlusCircle,
  MapPin,
  Globe,
  Clock,
  Navigation,
} from "lucide-react";
import { CATEGORY_GROUPS, DURATION_OPTIONS } from "@/lib/constants";
import type { DurationFilterValue } from "@/components/DurationAccordionPicker";

export interface WizardFilterResult {
  mode: "all" | "offline" | "online";
  duration: DurationFilterValue;
  category: string;
  useNearest: boolean;
}

interface SquadWizardModalProps {
  open: boolean;
  onClose: () => void;
  onApplyFindFilters: (result: WizardFilterResult) => void;
}

export function SquadWizardModal({
  open,
  onClose,
  onApplyFindFilters,
}: SquadWizardModalProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [intent, setIntent] = useState<"find" | "host" | null>(null);
  const [mode, setMode] = useState<"all" | "offline" | "online">("all");
  const [duration, setDuration] = useState<DurationFilterValue>("all");
  const [hostDuration, setHostDuration] = useState<number>(120);
  const [category, setCategory] = useState<string>("all");

  if (!open) return null;

  function resetAndClose() {
    setStep(1);
    setIntent(null);
    setMode("all");
    setDuration("all");
    setCategory("all");
    onClose();
  }

  function finishFind(useNearest: boolean, overrideDuration?: DurationFilterValue) {
    onApplyFindFilters({
      mode,
      duration: overrideDuration ?? duration,
      category,
      useNearest,
    });
    resetAndClose();
  }

  function finishHost(selectedDurationMinutes: number) {
    const params = new URLSearchParams();
    params.set("mode", mode === "online" ? "online" : "offline");
    if (category !== "all") params.set("category", category);
    params.set("duration", String(selectedDurationMinutes));
    resetAndClose();
    router.push(`/create?${params.toString()}`);
  }

  // Filter Step 3 categories strictly by the mode chosen in Step 2
  const visibleGroups =
    mode === "online"
      ? CATEGORY_GROUPS.filter((g) => g.id === "online_other")
      : mode === "offline"
      ? CATEGORY_GROUPS.filter((g) => g.id !== "online_other")
      : CATEGORY_GROUPS;

  const isOnlineTheme = mode === "online";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border-2 border-stone-200 space-y-5 max-h-[88vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="btn-3d-sm p-2 rounded-xl bg-white text-stone-700 hover:bg-stone-50"
                aria-label="上一步"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-orange-400 via-rose-300 to-violet-400 text-stone-950 text-xs font-black shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              Taiwan+1 找團精靈
            </div>
          </div>
          <button
            onClick={resetAndClose}
            className="btn-3d-sm p-2 rounded-xl bg-white text-stone-700 hover:bg-stone-50"
            aria-label="關閉"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Choose Intent */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-black text-stone-800">哈囉！現在心裡想做什麼？</h2>
              <p className="text-xs text-stone-500 mt-1 font-medium">
                跟著精靈一步步選，3 秒幫你找到最對味的夥伴！
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={() => {
                  setIntent("find");
                  setStep(2);
                }}
                className="btn-3d p-4 rounded-2xl bg-orange-50 hover:bg-orange-100/80 text-left flex items-center gap-3.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-orange-400 text-stone-950 flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-base font-black text-stone-800">🙋 我要找團加</div>
                  <div className="text-xs text-stone-600 mt-0.5 font-medium">
                    照我的空閒時間、距離與興趣，幫我篩出最適合的團
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setIntent("host");
                  setStep(2);
                }}
                className="btn-3d p-4 rounded-2xl bg-violet-50 hover:bg-violet-100/80 text-left flex items-center gap-3.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-violet-400 text-stone-950 flex items-center justify-center shrink-0">
                  <PlusCircle className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-base font-black text-stone-800">📣 我要當主揪開團</div>
                  <div className="text-xs text-stone-600 mt-0.5 font-medium">
                    我已經有想做的事，快速設定條件並直接發起揪團
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Online vs Offline */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-black text-stone-800">
                {intent === "find" ? "你想出門見面，還是在家線上聚？" : "這場揪團是實體見面還是線上？"}
              </h2>
              <p className="text-xs text-stone-500 mt-1">橘色代表線下實體、紫色代表線上組隊</p>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => {
                  setMode("offline");
                  setCategory("all");
                  setStep(3);
                }}
                className="btn-3d w-full p-4 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 text-left flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-white/60 text-stone-950 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-black text-sm">📍 線下實體活動</div>
                  <div className="text-xs text-stone-900 font-bold">運動、登山、逛展、電影、K歌、美食咖啡</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setMode("online");
                  setCategory("all");
                  setStep(3);
                }}
                className="btn-3d w-full p-4 rounded-2xl bg-violet-400 hover:bg-violet-500 text-stone-950 text-left flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-white/60 text-stone-950 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-black text-sm">🌐 線上組隊活動</div>
                  <div className="text-xs text-stone-900 font-bold">打遊戲、一起看直播、線上讀書會、一起用 App</div>
                </div>
              </button>

              {intent === "find" && (
                <button
                  onClick={() => {
                    setMode("all");
                    setCategory("all");
                    setStep(3);
                  }}
                  className="btn-3d w-full p-3.5 rounded-2xl bg-white text-stone-800 hover:bg-stone-50 text-center text-sm font-black"
                >
                  ✨ 都可以，全部看！
                </button>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Filtered Grouped Categories */}
        {step === 3 && (
          <div className="space-y-3.5">
            <div>
              <h2 className="text-lg font-black text-stone-800">
                {mode === "online"
                  ? "🌐 想參加哪一類線上組隊？"
                  : mode === "offline"
                  ? "📍 想參加哪一類線下實體活動？"
                  : "想做哪一類的活動？"}
              </h2>
              <p className="text-xs text-stone-500 mt-1">挑一個最有感覺的主題</p>
            </div>

            {intent === "find" && (
              <button
                onClick={() => {
                  setCategory("all");
                  setStep(4);
                }}
                className={`btn-3d-sm w-full py-2.5 px-3 rounded-xl text-xs font-black text-stone-950 ${
                  isOnlineTheme ? "bg-violet-400" : "bg-orange-400"
                }`}
              >
                ✨ 不限類別，全部都看
              </button>
            )}

            <div className="space-y-3">
              {visibleGroups.map((group) => (
                <div key={group.id} className="space-y-1.5">
                  <div className={`px-2.5 py-1 rounded-lg border text-[11px] font-black ${group.headerClass}`}>
                    {group.emoji} {group.title}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {group.items.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setCategory(cat.id);
                          setStep(4);
                        }}
                        className={`btn-3d-sm py-2.5 px-1.5 rounded-xl bg-white text-xs font-black text-stone-800 flex items-center justify-center gap-1 ${
                          isOnlineTheme ? "hover:bg-violet-50" : "hover:bg-orange-50"
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        <span className="truncate">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Duration (Online skips GPS step and finishes immediately!) */}
        {step === 4 && intent === "find" && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-black text-stone-800 flex items-center gap-1.5">
                <Clock className={`w-5 h-5 ${isOnlineTheme ? "text-violet-600" : "text-orange-500"}`} />
                你大概空出多少時間？
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                {mode === "online"
                  ? "選完時長馬上為你顯示符合的線上揪團！"
                  : "幫你過濾掉太長或太短的活動"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: "short", label: "⚡ 1 小時內快閃", sub: "輕鬆無負擔" },
                { id: "medium", label: "☕ 1 ~ 3 小時", sub: "最剛好的人氣時長" },
                { id: "long", label: "🌤️ 3 ~ 6 小時", sub: "半天行程" },
                { id: "one_day", label: "🚗 一日（旅遊）", sub: "整天輕旅行" },
                { id: "multi_day", label: "🧳 多日（旅遊）", sub: "過夜/兩天一夜以上" },
                { id: "all", label: "✨ 不限時長", sub: "全部都顯示" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    const nextDur = opt.id as DurationFilterValue;
                    setDuration(nextDur);
                    if (mode === "online") {
                      finishFind(false, nextDur);
                    } else {
                      setStep(5);
                    }
                  }}
                  className={`btn-3d-sm p-3.5 rounded-2xl bg-white text-left ${
                    isOnlineTheme ? "hover:bg-violet-50" : "hover:bg-orange-50"
                  }`}
                >
                  <div className="text-sm font-black text-stone-800">{opt.label}</div>
                  <div className="text-[11px] text-stone-500 mt-0.5 font-medium">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && intent === "host" && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-black text-stone-800">這場活動預計進行多久？</h2>
              <p className="text-xs text-stone-500 mt-1">選完馬上幫你帶入開團表單！</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DURATION_OPTIONS.map((d) => (
                <button
                  key={d.minutes}
                  onClick={() => {
                    setHostDuration(d.minutes);
                    finishHost(d.minutes);
                  }}
                  className={`btn-3d-sm py-3 px-3 rounded-2xl text-xs font-black ${
                    hostDuration === d.minutes
                      ? isOnlineTheme
                        ? "bg-violet-400 text-stone-950"
                        : "bg-orange-400 text-stone-950"
                      : "bg-white text-stone-800 hover:bg-stone-50"
                  }`}
                >
                  ⏱️ {d.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 5 (Find Offline/All): Nearest GPS or Browse */}
        {step === 5 && intent === "find" && (
          <div className="space-y-3">
            <h2 className="text-lg font-black text-stone-800">最後一步！要幫你找離你最近的嗎？</h2>
            <p className="text-xs text-stone-500">
              開啟手機定位後，我們會優先把離你最近、最快開始的團排在最前面！
            </p>

            <button
              onClick={() => finishFind(true)}
              className="btn-3d w-full py-4 rounded-2xl bg-orange-400 hover:bg-orange-500 text-stone-950 font-black text-sm flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              抓我手機定位，看離我最近的團！
            </button>

            <button
              onClick={() => finishFind(false)}
              className="btn-3d-sm w-full py-3.5 rounded-2xl bg-white hover:bg-stone-50 text-stone-800 font-black text-sm"
            >
              先不用定位，直接看推薦結果
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
