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
  group: "outdoor" | "indoor" | "lifestyle" | "online_other";
  badgeClass: string;
}

export interface CategoryGroup {
  id: CategoryOption["group"];
  title: string;
  emoji: string;
  headerClass: string;
  items: CategoryOption[];
}

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "outdoor",
    title: "戶外活動",
    emoji: "🏞️",
    headerClass: "bg-emerald-50 text-emerald-900 border-emerald-200",
    items: [
      { id: "outdoor_ball", label: "戶外球類運動", emoji: "🏀", group: "outdoor", badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-300" },
      { id: "outdoor_hiking", label: "登山", emoji: "⛰️", group: "outdoor", badgeClass: "bg-teal-50 text-teal-800 border-teal-300" },
      { id: "outdoor_spots", label: "景點", emoji: "📸", group: "outdoor", badgeClass: "bg-lime-50 text-lime-800 border-lime-300" },
    ],
  },
  {
    id: "indoor",
    title: "室內運動",
    emoji: "🏋️",
    headerClass: "bg-sky-50 text-sky-900 border-sky-200",
    items: [
      { id: "indoor_sport", label: "運動", emoji: "🏃", group: "indoor", badgeClass: "bg-sky-50 text-sky-800 border-sky-300" },
      { id: "indoor_gym", label: "重訓", emoji: "🏋️", group: "indoor", badgeClass: "bg-blue-50 text-blue-800 border-blue-300" },
      { id: "indoor_ball", label: "室內球類運動", emoji: "🏸", group: "indoor", badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-300" },
      { id: "indoor_swim", label: "游泳", emoji: "🏊", group: "indoor", badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-300" },
    ],
  },
  {
    id: "lifestyle",
    title: "吃喝玩樂・生活探索",
    emoji: "✨",
    headerClass: "bg-amber-50 text-amber-900 border-amber-200",
    items: [
      { id: "exhibition", label: "逛展", emoji: "🖼️", group: "lifestyle", badgeClass: "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-300" },
      { id: "event", label: "活動", emoji: "🎪", group: "lifestyle", badgeClass: "bg-rose-50 text-rose-800 border-rose-300" },
      { id: "shopping", label: "購物", emoji: "🛍️", group: "lifestyle", badgeClass: "bg-pink-50 text-pink-800 border-pink-300" },
      { id: "dining", label: "美食探店", emoji: "🍜", group: "lifestyle", badgeClass: "bg-amber-50 text-amber-800 border-amber-300" },
      { id: "coffee", label: "咖啡", emoji: "☕", group: "lifestyle", badgeClass: "bg-orange-50 text-orange-800 border-orange-300" },
      { id: "dessert", label: "甜點", emoji: "🍰", group: "lifestyle", badgeClass: "bg-rose-50 text-rose-800 border-rose-300" },
      { id: "novelty", label: "新奇", emoji: "🤩", group: "lifestyle", badgeClass: "bg-yellow-50 text-yellow-800 border-yellow-300" },
      { id: "chill", label: "放空", emoji: "☁️", group: "lifestyle", badgeClass: "bg-sky-50 text-sky-800 border-sky-300" },
      { id: "reading", label: "閱讀", emoji: "📚", group: "lifestyle", badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-300" },
      { id: "offline_other", label: "線下其它", emoji: "✨", group: "lifestyle", badgeClass: "bg-orange-100 text-orange-900 border-orange-400" },
    ],
  },
  {
    id: "online_other",
    title: "線上組隊",
    emoji: "🌐",
    headerClass: "bg-violet-50 text-violet-900 border-violet-200",
    items: [
      { id: "gaming", label: "線上遊戲", emoji: "🎮", group: "online_other", badgeClass: "bg-violet-50 text-violet-800 border-violet-300" },
      { id: "streaming", label: "看直播/用App", emoji: "📺", group: "online_other", badgeClass: "bg-purple-50 text-purple-800 border-purple-300" },
      { id: "online_other", label: "線上其它", emoji: "🌐", group: "online_other", badgeClass: "bg-violet-100 text-violet-900 border-violet-400" },
    ],
  },
];

export const SQUAD_CATEGORIES: CategoryOption[] = CATEGORY_GROUPS.flatMap((g) => g.items);

const baseMap: Record<string, CategoryOption> = Object.fromEntries(
  SQUAD_CATEGORIES.map((c) => [c.id, c])
);

// Backwards-compatible aliases for legacy category keys
export const CATEGORY_MAP: Record<string, CategoryOption> = {
  ...baseMap,
  other: baseMap.offline_other,
  badminton: baseMap.indoor_ball,
  running: baseMap.indoor_sport,
  study: baseMap.reading,
  hiking: baseMap.outdoor_hiking,
};

export function getCategoryDisplay(category: string, customCategory?: string | null) {
  const base = CATEGORY_MAP[category] || CATEGORY_MAP.offline_other;
  if ((category === "offline_other" || category === "online_other") && customCategory?.trim()) {
    return {
      ...base,
      label: customCategory.trim(),
    };
  }
  return base;
}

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
