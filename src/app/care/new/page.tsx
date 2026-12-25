"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ArrowLeft, Siren, CalendarPlus, ShieldCheck, Video } from "lucide-react";
import {
  CARE_REQUEST_TYPES,
  TAIWAN_DISTRICTS,
} from "@/lib/petConstants";
import { ImageUploader } from "@/components/ImageUploader";
import { PageVisualHero } from "@/components/PageVisualHero";

const LocationPinPicker = dynamic(
  () => import("@/components/LocationPinPicker").then((m) => m.LocationPinPicker),
  { ssr: false }
);

const CITIES = Object.keys(TAIWAN_DISTRICTS);

function getUpcomingDates(days = 10): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    out.push(`${yyyy}-${mm}-${dd}`);
  }
  return out;
}

export default function NewCareRequestPage() {
  const router = useRouter();
  const [requestType, setRequestType] = useState("CARE_WALK");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("台北市");
  const [district, setDistrict] = useState("大安區");
  const [locationDetail, setLocationDetail] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [recommendedVet, setRecommendedVet] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [hasHomeCamera, setHasHomeCamera] = useState(true);
  const [requireVerifiedKeeper, setRequireVerifiedKeeper] = useState(true);
  const [dateSlots, setDateSlots] = useState<string[]>([getUpcomingDates(1)[0]]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const upcomingDates = getUpcomingDates(10);
  const districts = TAIWAN_DISTRICTS[city] || [];
  const isEmergency = requestType === "SOS_LOST" || requestType === "SOS_RESCUE";

  function toggleDate(d: string) {
    setDateSlots((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !description.trim()) {
      setError("請填寫標題與詳細說明");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/care", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestType,
          title: title.trim(),
          description: description.trim(),
          city,
          district,
          locationDetail: locationDetail.trim(),
          googleMapsUrl: googleMapsUrl.trim(),
          latitude: coords?.lat ?? undefined,
          longitude: coords?.lng ?? undefined,
          recommendedVet: recommendedVet.trim(),
          photoUrl,
          hasHomeCamera,
          requireVerifiedKeeper: isEmergency ? false : requireVerifiedKeeper,
          dateSlots: isEmergency ? [] : dateSlots,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setError(data.error || "發佈失敗");
        return;
      }
      router.push("/");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen px-4 pt-4 pb-12 space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-black text-stone-800"
        >
          <ArrowLeft className="w-4 h-4" />
          回互助首頁
        </Link>
        <span className="text-xs font-black text-rose-600">
          🐾 飼主互助 / 緊急 SOS
        </span>
      </div>

      {/* 依所選類型動態切換溫馨水彩插畫 */}
      <PageVisualHero
        imageSrc={isEmergency ? "/rooms/sos.jpg" : "/rooms/care.jpg"}
        imageAlt={isEmergency ? "緊急救援協尋插畫" : "鄰居互助照顧插畫"}
        badge={isEmergency ? "🚨 緊急 SOS 模式" : "🤝 鄰居互助照顧"}
        title={
          isEmergency
            ? "發起全區緊急協尋／救援通報"
            : "找附近認證良人幫你照顧毛孩"
        }
        description={
          isEmergency
            ? "填寫走失或發現地點與特徵照片，立刻推播給同行政區的愛狗夥伴一起幫忙找！"
            : "臨時加班、出差或需要人陪看醫生？勾選需要幫忙的日期，讓周邊安心鄰居來接力。"
        }
        accentClass={
          isEmergency
            ? "from-rose-50 via-[#FAF8F3] to-orange-50/70"
            : "from-amber-50 via-[#FAF8F3] to-orange-50/70"
        }
        badgeClass={
          isEmergency
            ? "bg-rose-200 text-rose-950"
            : "bg-amber-200 text-stone-900"
        }
      />

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_5px_0_0_#1c1917] p-4 space-y-4"
      >
        <h1 className="text-lg font-black text-stone-950 flex items-center gap-2">
          <Siren className={`w-5 h-5 ${isEmergency ? "text-rose-600" : "text-orange-600"}`} />
          發起行政區互助或緊急 SOS
        </h1>

        {/* 1. 選擇類型 */}
        <div className="space-y-2">
          <label className="block text-xs font-black text-stone-800">
            1. 請選擇需要協助的類型 *
          </label>
          <div className="grid grid-cols-2 gap-2">
            {CARE_REQUEST_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRequestType(t.id)}
                className={`p-2.5 rounded-2xl border-2 text-left transition ${
                  requestType === t.id
                    ? t.isEmergency
                      ? "bg-rose-600 text-white border-stone-900 shadow-[0_3px_0_0_#1c1917]"
                      : "bg-orange-400 text-stone-950 border-stone-900 shadow-[0_3px_0_0_#1c1917]"
                    : "bg-[#FAF6F0] text-stone-800 border-stone-300"
                }`}
              >
                <div className="text-xs font-black">
                  {t.emoji} {t.shortLabel}
                </div>
                <div className="text-[10px] opacity-85 mt-0.5 leading-snug">
                  {t.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 2. 縣市與行政區 */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-black text-stone-800 mb-1">
              縣市 *
            </label>
            <select
              value={city}
              onChange={(e) => {
                const c = e.target.value;
                setCity(c);
                setDistrict(TAIWAN_DISTRICTS[c]?.[0] || "");
              }}
              className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0] focus:border-stone-900 focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-stone-800 mb-1">
              行政區 *
            </label>
            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setCoords(null);
              }}
              className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0] focus:border-stone-900 focus:outline-none"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 2.5 地圖標記大略生活圈（300m 隱私光圈） */}
        <LocationPinPicker
          city={city}
          district={district}
          lat={coords?.lat ?? null}
          lng={coords?.lng ?? null}
          onChange={setCoords}
        />

        {/* 3. 標題與詳細說明 */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-black text-stone-800 mb-1">
              標題 *
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isEmergency
                  ? "例如：🚨 黃金獵犬在大安森林公園附近走失，戴藍色項圈！"
                  : "例如：今晚臨時加班，求大安區認證良人幫忙遛柴犬 30 分鐘"
              }
              className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0] focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-stone-800 mb-1">
              毛孩狀況、注意事項與聯絡方式 *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="請寫下狗狗品種個性、餵食/散步習慣、是否有急診需求，以及你的 LINE 或聯絡電話（未登入訪客不會看到一般互助細節）。"
              className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0] focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        {/* 4. 照片上傳 */}
        <ImageUploader
          value={photoUrl}
          onChange={setPhotoUrl}
          label="上傳毛孩或現場照片（走失協尋強烈建議上傳！）"
        />

        {/* 5. 多日分天數接力勾選（非 SOS 顯示） */}
        {!isEmergency && (
          <div className="space-y-2 bg-[#FAF6F0] rounded-2xl border border-stone-200 p-3">
            <label className="text-xs font-black text-stone-900 flex items-center gap-1.5">
              <CalendarPlus className="w-4 h-4 text-orange-600" />
              需要照顧的日期（可複選多天，讓大家分天數接力幫忙！）
            </label>
            <div className="flex flex-wrap gap-1.5">
              {upcomingDates.map((d) => {
                const selected = dateSlots.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDate(d)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-black border-2 ${
                      selected
                        ? "bg-orange-400 border-stone-900 text-stone-950"
                        : "bg-white border-stone-300 text-stone-700"
                    }`}
                  >
                    {selected ? "✅ " : ""}
                    {d.slice(5)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. 安全開關與推薦醫院 */}
        {!isEmergency && (
          <div className="space-y-2">
            <label className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-300 rounded-2xl p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hasHomeCamera}
                onChange={(e) => setHasHomeCamera(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
              <Video className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="text-xs font-black text-emerald-950">
                家裡已安裝寵物監視器（雙方到府照護更安心）
              </span>
            </label>

            <label className="flex items-center gap-2.5 bg-amber-50 border border-amber-300 rounded-2xl p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={requireVerifiedKeeper}
                onChange={(e) => setRequireVerifiedKeeper(e.target.checked)}
                className="w-4 h-4 accent-amber-600"
              />
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="text-xs font-black text-stone-900">
                僅限站長馬吉審核通過的「🏅認證良人」接單
              </span>
            </label>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2.5">
          <div>
            <label className="block text-xs font-black text-stone-800 mb-1">
              常去或臨時緊急推薦的動物醫院（選填）
            </label>
            <input
              value={recommendedVet}
              onChange={(e) => setRecommendedVet(e.target.value)}
              placeholder="例如：大安 24H 全國動物醫院（萬一有狀況請直接帶去這間）"
              className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0] focus:border-stone-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-stone-800 mb-1">
              大約地標或 Google Maps 連結（選填）
            </label>
            <input
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              placeholder="貼上 Google Maps 網址，方便鄰居快速導航"
              className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0] focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="text-xs font-black text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`btn-3d w-full py-3.5 rounded-2xl text-sm font-black disabled:opacity-50 ${
            isEmergency
              ? "bg-rose-600 text-white"
              : "bg-orange-400 text-stone-950"
          }`}
        >
          {submitting
            ? "發佈中…"
            : isEmergency
            ? "🚨 立即發佈緊急 SOS 通知全台鄰居"
            : "🐾 發佈行政區互助請求"}
        </button>
      </form>
    </main>
  );
}
