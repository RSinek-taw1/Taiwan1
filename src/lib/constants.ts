export const TAIWAN_CITIES = [
  "線上",
  "台北市",
  "新北市",
  "基隆市",
  "桃園市",
  "新竹市",
  "新竹縣",
  "苗栗縣",
  "台中市",
  "彰化縣",
  "南投縣",
  "雲林縣",
  "嘉義市",
  "嘉義縣",
  "台南市",
  "高雄市",
  "屏東縣",
  "宜蘭縣",
  "花蓮縣",
  "台東縣",
  "澎湖縣",
  "金門縣",
  "連江縣",
] as const;

export type TaiwanCity = (typeof TAIWAN_CITIES)[number];

export const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  台北市: { lat: 25.033, lng: 121.5654 },
  新北市: { lat: 25.012, lng: 121.4657 },
  基隆市: { lat: 25.1276, lng: 121.7392 },
  桃園市: { lat: 24.9936, lng: 121.301 },
  新竹市: { lat: 24.8138, lng: 120.9675 },
  新竹縣: { lat: 24.8387, lng: 121.0177 },
  苗栗縣: { lat: 24.5602, lng: 120.8214 },
  台中市: { lat: 24.1477, lng: 120.6736 },
  彰化縣: { lat: 24.0518, lng: 120.5161 },
  南投縣: { lat: 23.9609, lng: 120.9719 },
  雲林縣: { lat: 23.7092, lng: 120.4313 },
  嘉義市: { lat: 23.4801, lng: 120.4491 },
  嘉義縣: { lat: 23.4518, lng: 120.2555 },
  台南市: { lat: 22.9997, lng: 120.227 },
  高雄市: { lat: 22.6273, lng: 120.3014 },
  屏東縣: { lat: 22.5519, lng: 120.5487 },
  宜蘭縣: { lat: 24.7021, lng: 121.7378 },
  花蓮縣: { lat: 23.9872, lng: 121.6016 },
  台東縣: { lat: 22.7972, lng: 121.0714 },
  澎湖縣: { lat: 23.5712, lng: 119.5793 },
  金門縣: { lat: 24.4493, lng: 118.3767 },
  連江縣: { lat: 26.1505, lng: 119.9499 },
};

export interface CategoryOption {
  id: string;
  label: string;
  emoji: string;
  badgeClass: string;
}

export const SQUAD_CATEGORIES: CategoryOption[] = [
  { id: "badminton", label: "羽球運動", emoji: "🏸", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { id: "running", label: "慢跑健身", emoji: "🏃", badgeClass: "bg-sky-50 text-sky-700 border-sky-200" },
  { id: "dining", label: "吃飯探店", emoji: "🍜", badgeClass: "bg-amber-50 text-amber-700 border-amber-200" },
  { id: "coffee", label: "喝咖啡放空", emoji: "☕", badgeClass: "bg-orange-50 text-orange-700 border-orange-200" },
  { id: "study", label: "讀書自習", emoji: "📚", badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { id: "hiking", label: "爬山戶外", emoji: "⛰️", badgeClass: "bg-teal-50 text-teal-700 border-teal-200" },
  { id: "gaming", label: "線上遊戲", emoji: "🎮", badgeClass: "bg-violet-50 text-violet-700 border-violet-200" },
  { id: "streaming", label: "看直播/用App", emoji: "📺", badgeClass: "bg-pink-50 text-pink-700 border-pink-200" },
  { id: "other", label: "其他揪團", emoji: "✨", badgeClass: "bg-stone-100 text-stone-700 border-stone-200" },
];

export const CATEGORY_MAP: Record<string, CategoryOption> = Object.fromEntries(
  SQUAD_CATEGORIES.map((c) => [c.id, c])
);

export const DURATION_OPTIONS = [
  { minutes: 30, label: "30 分鐘（快閃）" },
  { minutes: 60, label: "1 小時" },
  { minutes: 90, label: "1.5 小時" },
  { minutes: 120, label: "2 小時" },
  { minutes: 180, label: "3 小時" },
  { minutes: 240, label: "4 小時（半天）" },
  { minutes: 360, label: "6 小時" },
  { minutes: 480, label: "8 小時（一整天）" },
] as const;

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `預計 ${minutes} 分鐘`;
  const hrs = minutes / 60;
  if (Number.isInteger(hrs)) return `預計 ${hrs} 小時`;
  return `預計 ${hrs.toFixed(1)} 小時`;
}

export const TIME_FLEX_OPTIONS = [
  "準時集合",
  "前後 30 分鐘可協調",
  "隨時可約、彈性配合",
] as const;

export const AVATAR_GRADIENTS = [
  "from-orange-400 to-rose-500",
  "from-emerald-400 to-teal-500",
  "from-sky-400 to-indigo-500",
  "from-amber-400 to-orange-500",
  "from-violet-400 to-fuchsia-500",
  "from-pink-400 to-rose-500",
] as const;

export function getPublicUserName(
  user: {
    displayName: string;
    isAnonymous: boolean;
    anonymousCode: string;
  },
  forceAnonymous = false
): string {
  if (forceAnonymous || user.isAnonymous) {
    return `匿名夥伴 #${user.anonymousCode}`;
  }
  return user.displayName;
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function buildGoogleMapsLink(
  googleMapsUrl: string | null | undefined,
  locationDetail: string,
  city: string,
  district: string,
  lat?: number | null,
  lng?: number | null
): string {
  if (googleMapsUrl && googleMapsUrl.trim().startsWith("http")) {
    return googleMapsUrl.trim();
  }
  const query = encodeURIComponent(
    `${city}${district ? " " + district : ""} ${locationDetail}`.trim()
  );
  if (lat != null && lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
