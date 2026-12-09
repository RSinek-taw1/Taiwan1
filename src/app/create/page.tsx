"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Globe, MapPin, Send, Ghost } from "lucide-react";
import {
  SQUAD_CATEGORIES,
  TAIWAN_CITIES,
  TIME_FLEX_OPTIONS,
} from "@/lib/constants";
import { LoginPromptModal } from "@/components/LoginPromptModal";

function defaultDateTimeLocal() {
  const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function CreateSquadPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("badminton");
  const [isOnline, setIsOnline] = useState(false);
  const [city, setCity] = useState("台北市");
  const [district, setDistrict] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [startTime, setStartTime] = useState(defaultDateTimeLocal());
  const [timeFlexibility, setTimeFlexibility] = useState<string>(TIME_FLEX_OPTIONS[0]);
  const [maxMembers, setMaxMembers] = useState(4);
  const [description, setDescription] = useState("");
  const [authorAnonymous, setAuthorAnonymous] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => {
        setIsLoggedIn(Boolean(d.user));
        if (d.user?.city && d.user.city !== "線上") {
          setCity(d.user.city);
        }
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          isOnline,
          city: isOnline ? "線上" : city,
          district: isOnline ? "線上組隊" : district,
          locationDetail,
          startTime: new Date(startTime).toISOString(),
          timeFlexibility,
          maxMembers: Number(maxMembers),
          description,
          authorAnonymous,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "發佈失敗，請檢查欄位");
        return;
      }
      router.push(`/squad/${data.id}`);
    } catch {
      setError("網路異常，請稍後再試");
    } finally {
      setSubmitting(false);
    }
  }

  if (!checkingAuth && !isLoggedIn) {
    return (
      <main className="min-h-screen bg-[#faf8f5]">
        <LoginPromptModal
          open={true}
          onClose={() => router.push("/")}
          title="登入後即可發起揪團"
          subtitle="使用 Google 或 LINE 登入，30 秒就能發出揪團邀請全台灣夥伴 +1！"
          callbackUrl="/create"
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-10">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/70 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-stone-100 text-stone-700"
          aria-label="返回"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base font-black text-stone-900">發起新揪團 +1</h1>
          <p className="text-[11px] text-stone-500">填寫想做的事、時間與地點，立刻找夥伴</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="p-4 space-y-5">
        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {error}
          </div>
        )}

        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-700">
            揪團標題 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            minLength={3}
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：今晚大安運動中心打羽球、週末一起去咖啡廳讀書..."
            className="w-full px-4 py-3 rounded-2xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <p className="text-[11px] text-stone-400">未登入訪客只看得到標題、縣市/線上與活動分類。</p>
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-700">活動分類</label>
          <div className="grid grid-cols-3 gap-2">
            {SQUAD_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.id);
                  if (cat.id === "gaming" || cat.id === "streaming") {
                    setIsOnline(true);
                  }
                }}
                className={`py-2.5 px-2 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                  category === cat.id
                    ? "bg-orange-500 text-white border-orange-500 shadow-xs"
                    : "bg-white text-stone-700 border-stone-200 hover:border-stone-300"
                }`}
              >
                <span>{cat.emoji}</span>
                <span className="truncate">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Physical vs Online */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-stone-700">集合方式</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsOnline(false)}
              className={`py-3 rounded-2xl border text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                !isOnline
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-600 border-stone-200"
              }`}
            >
              <MapPin className="w-4 h-4" />
              實體見面
            </button>
            <button
              type="button"
              onClick={() => setIsOnline(true)}
              className={`py-3 rounded-2xl border text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                isOnline
                  ? "bg-violet-600 text-white border-violet-600"
                  : "bg-white text-stone-600 border-stone-200"
              }`}
            >
              <Globe className="w-4 h-4" />
              線上組隊
            </button>
          </div>
        </div>

        {/* City + District + Detail */}
        {!isOnline ? (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">縣市</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-3 rounded-2xl bg-white border border-stone-200 text-sm font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                {TAIWAN_CITIES.filter((c) => c !== "線上").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">區域（選填）</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="例如：大安區、西區"
                maxLength={20}
                className="w-full px-3 py-3 rounded-2xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-700">
            {isOnline ? "線上方式 / 平台（僅登入可見）" : "集合地點（僅登入可見）"}{" "}
            <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={locationDetail}
            onChange={(e) => setLocationDetail(e.target.value)}
            placeholder={
              isOnline
                ? "例如：App 內建聊天室、Discord 語音、Switch 連線..."
                : "例如：捷運象山站 2 號出口、總圖 3F 閱覽區..."
            }
            maxLength={120}
            className="w-full px-4 py-3 rounded-2xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        {/* Time & Max Members */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700">
              希望時間 <span className="text-rose-500">*</span>
            </label>
            <input
              type="datetime-local"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3.5 py-3 rounded-2xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700">人數上限（含自己）</label>
            <select
              value={maxMembers}
              onChange={(e) => setMaxMembers(Number(e.target.value))}
              className="w-full px-3.5 py-3 rounded-2xl bg-white border border-stone-200 text-sm font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              {[2, 3, 4, 5, 6, 8, 10, 12, 16, 20].map((n) => (
                <option key={n} value={n}>
                  {n} 人成團
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Time Flex */}
        <div className="flex gap-2 flex-wrap">
          {TIME_FLEX_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setTimeFlexibility(opt)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                timeFlexibility === opt
                  ? "bg-orange-100 text-orange-700 border-orange-300"
                  : "bg-white text-stone-600 border-stone-200"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-stone-700">
            活動內容與備註 <span className="text-rose-500">*</span>
          </label>
          <textarea
            required
            minLength={5}
            maxLength={1000}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="說明一下想怎麼玩、費用 AA 制、是否新手友善、社恐友善等，讓夥伴更放心 +1！"
            className="w-full px-4 py-3 rounded-2xl bg-white border border-stone-200 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        {/* Anonymous Toggle */}
        <label className="flex items-center justify-between p-4 rounded-2xl bg-white border border-stone-200 cursor-pointer">
          <div className="flex items-center gap-2.5">
            <Ghost className="w-5 h-5 text-stone-500" />
            <div>
              <div className="text-sm font-bold text-stone-800">此篇以匿名身分發佈</div>
              <div className="text-[11px] text-stone-500">不顯示你的自訂暱稱與個人專頁連結</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={authorAnonymous}
            onChange={(e) => setAuthorAnonymous(e.target.checked)}
            className="w-5 h-5 rounded accent-orange-500"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:opacity-95 active:scale-[0.99] text-white font-black text-base shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          {submitting ? "發佈中..." : "立即發佈揪團 +1"}
        </button>
      </form>
    </main>
  );
}
