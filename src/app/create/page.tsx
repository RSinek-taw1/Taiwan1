"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Globe,
  MapPin,
  Send,
  Ghost,
  CalendarClock,
  Clock,
  Timer,
  Navigation,
  ExternalLink,
} from "lucide-react";
import {
  buildGoogleMapsLink,
  COST_OPTIONS,
  DURATION_OPTIONS,
  TAIWAN_CITIES,
  TIME_FLEX_OPTIONS,
  VIBE_TAG_OPTIONS,
} from "@/lib/constants";
import { LoginPromptModal } from "@/components/LoginPromptModal";
import { CategoryAccordionPicker } from "@/components/CategoryAccordionPicker";

function formatLocalInput(hoursAhead: number) {
  const d = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function CreateSquadForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "indoor_ball");
  const [customCategory, setCustomCategory] = useState("");
  const [isOnline, setIsOnline] = useState(searchParams.get("mode") === "online");
  const [city, setCity] = useState("台北市");
  const [district, setDistrict] = useState("");
  const [locationDetail, setLocationDetail] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);

  const [recruitEndTime, setRecruitEndTime] = useState(formatLocalInput(2));
  const [startTime, setStartTime] = useState(formatLocalInput(4));
  const [durationMinutes, setDurationMinutes] = useState(
    Number(searchParams.get("duration")) || 120
  );
  const [timeFlexibility, setTimeFlexibility] = useState<string>(TIME_FLEX_OPTIONS[0]);
  const [costType, setCostType] = useState<string>("AA 制");
  const [selectedVibes, setSelectedVibes] = useState<string[]>(["新手友善"]);
  const [maxMembers, setMaxMembers] = useState(4);
  const [description, setDescription] = useState("");
  const [authorAnonymous, setAuthorAnonymous] = useState(false);
  const [isPoliticalOrReligious, setIsPoliticalOrReligious] = useState(false);
  const [agreedDisclaimer, setAgreedDisclaimer] = useState(false);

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

  function captureCurrentGps() {
    if (!("geolocation" in navigator)) {
      setError("你的裝置瀏覽器不支援定位功能");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lng);
        if (!googleMapsUrl) {
          setGoogleMapsUrl(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
        }
        setLocating(false);
      },
      () => {
        setError("無法取得目前定位，仍可手動輸入地點或貼上 Google Maps 連結");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (recruitEndTime && startTime && new Date(recruitEndTime) > new Date(startTime)) {
      setError("「徵求期截止時間」不能晚於「活動開始時間」，請調整後再發佈！");
      return;
    }

    if (!agreedDisclaimer) {
      setError("發起揪團前必須先勾選同意免責聲明與法律責任自負條款！");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          customCategory:
            category === "offline_other" || category === "online_other" ? customCategory : "",
          isOnline,
          city: isOnline ? "線上" : city,
          district: isOnline ? "線上組隊" : district,
          locationDetail,
          googleMapsUrl: isOnline ? "" : googleMapsUrl,
          latitude: isOnline ? null : latitude,
          longitude: isOnline ? null : longitude,
          recruitEndTime: recruitEndTime ? new Date(recruitEndTime).toISOString() : null,
          startTime: new Date(startTime).toISOString(),
          durationMinutes: Number(durationMinutes),
          timeFlexibility,
          costType,
          vibeTags: selectedVibes.join(","),
          maxMembers: Number(maxMembers),
          description,
          authorAnonymous,
          isPoliticalOrReligious:
            isPoliticalOrReligious || category === "politics" || category === "religion",
          agreedDisclaimer: true,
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
      <main className="min-h-screen bg-[#faf6f0]">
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

  const previewMapUrl =
    !isOnline && locationDetail.trim()
      ? buildGoogleMapsLink(googleMapsUrl, locationDetail, city, district, latitude, longitude)
      : "";

  return (
    <main className="min-h-screen pb-12">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/70 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 -ml-2 rounded-full hover:bg-stone-100 text-stone-700"
          aria-label="返回"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base font-black text-stone-900">發起新揪團 +1</h1>
          <p className="text-[11px] text-stone-500">設定徵求期、活動時間時長與地點，馬上找夥伴</p>
        </div>
      </header>

      {/* Dynamic Theme Header Indicator: Orange for Offline, Violet for Online */}
      <div
        className={`mx-4 mt-3 px-4 py-2.5 rounded-2xl border-2 border-stone-900 text-stone-950 text-xs font-black flex items-center justify-center gap-2 ${
          isOnline ? "bg-violet-400" : "bg-orange-400"
        }`}
      >
        {isOnline ? <Globe className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
        <span>
          {isOnline ? "目前正在發起：🌐 線上組隊活動（紫色區）" : "目前正在發起：📍 線下實體活動（橘色區）"}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-5">
        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {error}
          </div>
        )}

        {/* Quick "Pick Me Up / Free Time Wish" Helper */}
        <button
          type="button"
          onClick={() => {
            if (!selectedVibes.includes("求撿/空檔許願")) {
              setSelectedVibes((prev) => [...prev, "求撿/空檔許願"]);
            }
            if (!title.trim()) {
              setTitle("【求撿空檔】這段時間剛好有空，有人缺伴可以撿我嗎？");
            }
          }}
          className="btn-3d-sm w-full py-2.5 px-3.5 rounded-2xl bg-white hover:bg-stone-50 text-stone-800 text-xs font-black flex items-center justify-center gap-1.5"
        >
          <span>🙋 不想當主揪？點我切換「空檔求撿許願」模式</span>
        </button>

        {/* Physical vs Online High-Contrast Switch */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-stone-700">活動型態（顏色區分）</label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIsOnline(false)}
              className={`btn-3d py-3.5 rounded-2xl text-sm font-black flex items-center justify-center gap-1.5 ${
                !isOnline
                  ? "bg-orange-400 text-stone-950"
                  : "bg-orange-50 text-orange-950"
              }`}
            >
              <MapPin className="w-4 h-4" />
              線下實體見面
            </button>
            <button
              type="button"
              onClick={() => setIsOnline(true)}
              className={`btn-3d py-3.5 rounded-2xl text-sm font-black flex items-center justify-center gap-1.5 ${
                isOnline
                  ? "bg-violet-400 text-stone-950"
                  : "bg-violet-50 text-violet-950"
              }`}
            >
              <Globe className="w-4 h-4" />
              線上組隊活動
            </button>
          </div>
        </div>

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
            placeholder="例如：1/1 總統府元旦升旗！一起熱血迎新年"
            className="w-full px-4 py-3 rounded-2xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <p className="text-[11px] text-stone-400">未登入訪客只看得到標題、縣市/線上與活動分類。</p>
        </div>

        {/* Category (Expandable Grouped Picker + Custom Category Input) */}
        <div className="space-y-2">
          <label className="text-xs font-black text-stone-900">活動類別</label>
          <CategoryAccordionPicker
            value={category}
            initialMode={isOnline ? "online" : "offline"}
            allowAll={false}
            onModeChange={(nextMode) => {
              if (nextMode === "online") setIsOnline(true);
              if (nextMode === "offline") setIsOnline(false);
            }}
            onChange={(catId) => {
              setCategory(catId);
              if (catId === "politics" || catId === "religion") {
                setIsPoliticalOrReligious(true);
              }
              if (catId === "gaming" || catId === "streaming" || catId === "online_other") {
                setIsOnline(true);
              } else if (catId === "offline_other") {
                setIsOnline(false);
              }
            }}
          />
          {(category === "offline_other" || category === "online_other") && (
            <div
              className={`p-3.5 rounded-2xl border-2 border-stone-900 space-y-1.5 ${
                category === "online_other" ? "bg-violet-50" : "bg-orange-50"
              }`}
            >
              <label className="text-xs font-black text-stone-900">
                {category === "online_other"
                  ? "🌐 請自訂「線上其它」的活動類別 *"
                  : "✨ 請自訂「線下其它」的活動類別 *"}
              </label>
              <input
                type="text"
                required
                maxLength={16}
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder={
                  category === "online_other"
                    ? "例如：線上K歌、一起寫程式、線上讀書會..."
                    : "例如：桌遊、密室逃脫、看電影、攝影外拍..."
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-stone-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>
          )}
        </div>

        {/* Two-Stage Timing Card */}
        <div className="p-4 rounded-3xl bg-white border border-stone-200/90 space-y-4">
          <div className="text-xs font-black text-stone-900 flex items-center gap-1.5">
            <CalendarClock className="w-4 h-4 text-orange-500" />
            揪團時間規劃（徵求期 ＋ 活動開始與時長）
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-amber-800 flex items-center gap-1">
              1️⃣ 徵求期截止時間（即日起徵求至何時？）
            </label>
            <input
              type="datetime-local"
              value={recruitEndTime}
              onChange={(e) => setRecruitEndTime(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            {recruitEndTime && startTime && new Date(recruitEndTime) > new Date(startTime) && (
              <p className="text-[11px] font-bold text-rose-600">
                ⚠️ 徵求截止時間晚於活動開始時間，請提早至活動開始前。
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-orange-500" />
                2️⃣ 活動開始日期與時間 <span className="text-rose-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                <Timer className="w-3.5 h-3.5 text-orange-500" />
                3️⃣ 預計活動多久
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
              >
                {DURATION_OPTIONS.map((d) => (
                  <option key={d.minutes} value={d.minutes}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
        </div>

        {/* Location + Google Maps Integration */}
        <div className="p-4 rounded-3xl bg-white border border-stone-200/90 space-y-3.5">
          {!isOnline && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">縣市</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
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
                  placeholder="例如：大安區、中正區"
                  maxLength={20}
                  className="w-full px-3 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700">
              {isOnline ? "線上方式 / 平台（僅登入可見）" : "集合地點（僅登入可見）"}{" "}
              <span className="text-rose-500">*</span>
            </label>
            {isOnline && (
              <div className="flex flex-wrap gap-1.5 pb-1">
                {[
                  "App 內建聊天室",
                  "Discord 語音",
                  "YouTube 直播",
                  "Twitch 直播",
                  "Steam 連線",
                  "Switch 連線",
                  "手遊組隊",
                ].map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setLocationDetail(plat)}
                    className={`px-2.5 py-1 rounded-xl border text-[11px] font-black ${
                      locationDetail === plat
                        ? "bg-violet-400 text-stone-950 border-stone-900"
                        : "bg-white text-stone-700 border-stone-300 hover:border-violet-400"
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>
            )}
            <input
              type="text"
              required
              value={locationDetail}
              onChange={(e) => setLocationDetail(e.target.value)}
              placeholder={
                isOnline
                  ? "例如：App 內建聊天室、Discord 語音、Switch 連線..."
                  : "例如：捷運台大醫院站 1 號出口、大安運動中心..."
              }
              maxLength={120}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          {!isOnline && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-stone-700">
                  Google Maps 連結（選填，留空會自動依地點產生導航）
                </label>
                <button
                  type="button"
                  onClick={captureCurrentGps}
                  disabled={locating}
                  className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold flex items-center gap-1 shrink-0"
                >
                  <Navigation className="w-3 h-3" />
                  {locating ? "抓取中..." : latitude ? "已附目前座標" : "抓我目前定位"}
                </button>
              </div>
              <input
                type="url"
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                placeholder="貼上 Google 地圖分享網址（https://maps.app.goo.gl/...）"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              {previewMapUrl && (
                <a
                  href={previewMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:underline"
                >
                  <ExternalLink className="w-3 h-3" /> 預覽 Google 地圖導航位置
                </a>
              )}
            </div>
          )}
        </div>

        {/* Cost Type + Vibe Tags */}
        <div className="p-4 rounded-3xl bg-white border border-stone-200/90 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-black text-stone-800">💰 費用方式</label>
            <div className="flex flex-wrap gap-2">
              {COST_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCostType(opt)}
                  className={`btn-3d-sm px-3 py-1.5 rounded-xl text-xs font-black ${
                    costType === opt
                      ? isOnline
                        ? "bg-violet-400 text-stone-950"
                        : "bg-orange-400 text-stone-950"
                      : "bg-white text-stone-800"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-stone-800">
              🏷️ 氣氛與友善標籤（可複選）
            </label>
            <div className="flex flex-wrap gap-2">
              {VIBE_TAG_OPTIONS.map((tag) => {
                const active = selectedVibes.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setSelectedVibes((prev) =>
                        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                      )
                    }
                    className={`btn-3d-sm px-3 py-1.5 rounded-xl text-xs font-black ${
                      active
                        ? isOnline
                          ? "bg-violet-400 text-stone-950"
                          : "bg-orange-400 text-stone-950"
                        : "bg-white text-stone-700"
                    }`}
                  >
                    {active ? `✓ ${tag}` : tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Max Members */}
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

        {/* Political / Religious Tag Toggle */}
        <label className="flex items-center justify-between p-4 rounded-2xl bg-white border border-stone-200 cursor-pointer">
          <div>
            <div className="text-sm font-bold text-stone-800">🏛️ 此活動涉及政治或宗教相關主題</div>
            <div className="text-[11px] text-stone-500">
              勾選後將標示為政治／宗教活動（立場與站方無關），供其他用戶依偏好篩選
            </div>
          </div>
          <input
            type="checkbox"
            checked={isPoliticalOrReligious || category === "politics" || category === "religion"}
            onChange={(e) => setIsPoliticalOrReligious(e.target.checked)}
            className="w-5 h-5 rounded accent-orange-500 shrink-0 ml-2"
          />
        </label>

        {/* Mandatory Legal Disclaimer Checkbox */}
        <label className="flex items-start gap-2.5 p-4 rounded-2xl bg-stone-50 border-2 border-stone-300 cursor-pointer text-xs text-stone-700 leading-relaxed">
          <input
            type="checkbox"
            checked={agreedDisclaimer}
            onChange={(e) => setAgreedDisclaimer(e.target.checked)}
            className="mt-0.5 w-5 h-5 accent-orange-500 shrink-0"
          />
          <span>
            <strong>【必勾・法律免責聲明】</strong>
            本人保證本活動內容完全合法，無涉詐騙、暴力、色情、賭博、毒品或任何不法行為；一切活動內容、言論、政治／宗教立場與實體／線上互動皆與站方無關，<strong>若有民刑事法律責任概由本人自負</strong>。
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting || !agreedDisclaimer}
          className={`btn-3d-lg w-full py-4 rounded-2xl text-stone-950 font-black text-base flex items-center justify-center gap-2 disabled:opacity-60 ${
            isOnline ? "bg-violet-400 hover:bg-violet-500" : "bg-orange-400 hover:bg-orange-500"
          }`}
        >
          <Send className="w-4 h-4" />
          {submitting
            ? "發佈中..."
            : isOnline
            ? "立即發佈線上揪團 +1"
            : "立即發佈線下揪團 +1"}
        </button>
      </form>
    </main>
  );
}

export default function CreateSquadPage() {
  return (
    <Suspense
      fallback={
        <main className="p-4">
          <div className="h-48 rounded-3xl bg-white border border-stone-200 animate-pulse" />
        </main>
      }
    >
      <CreateSquadForm />
    </Suspense>
  );
}
