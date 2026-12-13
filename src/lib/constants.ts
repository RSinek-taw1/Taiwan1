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

const OFFLINE_BADGE = "bg-white text-stone-900 border-orange-300";
const ONLINE_BADGE = "bg-white text-stone-900 border-violet-300";

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "outdoor",
    title: "戶外活動",
    emoji: "🏞️",
    headerClass: "bg-white text-stone-900 border-orange-300",
    items: [
      { id: "outdoor_ball", label: "戶外球類運動", emoji: "🏀", group: "outdoor", badgeClass: OFFLINE_BADGE },
      { id: "outdoor_hiking", label: "登山", emoji: "⛰️", group: "outdoor", badgeClass: OFFLINE_BADGE },
      { id: "outdoor_spots", label: "景點", emoji: "📸", group: "outdoor", badgeClass: OFFLINE_BADGE },
    ],
  },
  {
    id: "indoor",
    title: "室內運動",
    emoji: "🏋️",
    headerClass: "bg-white text-stone-900 border-orange-300",
    items: [
      { id: "indoor_sport", label: "運動", emoji: "🏃", group: "indoor", badgeClass: OFFLINE_BADGE },
      { id: "indoor_gym", label: "重訓", emoji: "🏋️", group: "indoor", badgeClass: OFFLINE_BADGE },
      { id: "indoor_ball", label: "室內球類運動", emoji: "🏸", group: "indoor", badgeClass: OFFLINE_BADGE },
      { id: "indoor_swim", label: "游泳", emoji: "🏊", group: "indoor", badgeClass: OFFLINE_BADGE },
    ],
  },
  {
    id: "lifestyle",
    title: "吃喝玩樂・生活探索",
    emoji: "✨",
    headerClass: "bg-white text-stone-900 border-orange-300",
    items: [
      { id: "exhibition", label: "逛展", emoji: "🖼️", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "event", label: "活動", emoji: "🎪", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "shopping", label: "購物", emoji: "🛍️", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "dining", label: "美食探店", emoji: "🍜", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "coffee", label: "咖啡", emoji: "☕", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "dessert", label: "甜點", emoji: "🍰", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "novelty", label: "新奇", emoji: "🤩", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "chill", label: "放空", emoji: "☁️", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "reading", label: "閱讀", emoji: "📚", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "movie", label: "電影", emoji: "🎬", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "karaoke", label: "K歌", emoji: "🎤", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "offline_other", label: "線下其它", emoji: "✨", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "politics", label: "政治", emoji: "🏛️", group: "lifestyle", badgeClass: OFFLINE_BADGE },
      { id: "religion", label: "宗教", emoji: "🙏", group: "lifestyle", badgeClass: OFFLINE_BADGE },
    ],
  },
  {
    id: "online_other",
    title: "線上組隊",
    emoji: "🌐",
    headerClass: "bg-white text-stone-900 border-violet-300",
    items: [
      { id: "gaming", label: "線上遊戲", emoji: "🎮", group: "online_other", badgeClass: ONLINE_BADGE },
      { id: "streaming", label: "看直播/用App", emoji: "📺", group: "online_other", badgeClass: ONLINE_BADGE },
      { id: "online_other", label: "線上其它", emoji: "🌐", group: "online_other", badgeClass: ONLINE_BADGE },
    ],
  },
];

export const SQUAD_CATEGORIES: CategoryOption[] = CATEGORY_GROUPS.flatMap((g) => g.items);

const baseMap: Record<string, CategoryOption> = Object.fromEntries(
  SQUAD_CATEGORIES.map((c) => [c.id, c])
);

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
  { minutes: 360, label: "6 小時（半天+）" },
  { minutes: 720, label: "一日（旅遊／一整天）" },
  { minutes: 2880, label: "多日（旅遊／2天1夜）" },
  { minutes: 4320, label: "多日（旅遊／3天2夜）" },
  { minutes: 5760, label: "多日（旅遊／4天以上）" },
] as const;

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `預計 ${minutes} 分鐘`;
  if (minutes >= 2880) {
    const days = Math.round(minutes / 1440);
    return `預計 ${days} 日（多日旅遊）`;
  }
  if (minutes >= 480) return "預計 一日（旅遊/整天）";
  const hrs = minutes / 60;
  if (Number.isInteger(hrs)) return `預計 ${hrs} 小時`;
  return `預計 ${hrs.toFixed(1)} 小時`;
}

export const TIME_FLEX_OPTIONS = [
  "準時集合",
  "前後 30 分鐘可協調",
  "隨時可約、彈性配合",
] as const;

export const COST_OPTIONS = [
  "免費",
  "AA 制",
  "現場平分",
  "各自點餐",
  "主揪請客",
] as const;

export const VIBE_TAG_OPTIONS = [
  "新手友善",
  "社恐友善",
  "女生限定",
  "禁菸",
  "隨性解散",
  "可晚到早退",
  "求撿/空檔許願",
] as const;

export const AVATAR_GRADIENTS = [
  "from-orange-500 to-orange-600",
  "from-violet-500 to-violet-600",
  "from-stone-700 to-stone-900",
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

export const TERMS_VERSION = "2026-12-v1";

export const LEGAL_DISCLAIMER_SHORT =
  "免責聲明：本平台僅為免費資訊交流空間，非活動主辦方。一切活動內容、言論、政治或宗教立場均與站方無關，若有法律責任請各用戶自負。";

export function isSensitiveCategory(category: string, isPoliticalOrReligious?: boolean): boolean {
  return Boolean(isPoliticalOrReligious || category === "politics" || category === "religion");
}

export function getSquadLifecycle(
  post: {
    status: string;
    startTime: Date | string;
    durationMinutes: number;
    recruitEndTime?: Date | string | null;
  },
  nowMs = Date.now()
) {
  const startMs = new Date(post.startTime).getTime();
  const endMs = startMs + (post.durationMinutes || 120) * 60 * 1000;
  const recruitEndMs = post.recruitEndTime ? new Date(post.recruitEndTime).getTime() : null;
  const chatExpireMs = endMs + 7 * 24 * 60 * 60 * 1000;

  const isActivityEnded = nowMs > endMs;
  const isRecruitExpired = recruitEndMs !== null && nowMs > recruitEndMs;
  const isChatReadOnly = nowMs > chatExpireMs;
  const isJoinable = post.status === "OPEN" && !isActivityEnded && !isRecruitExpired;

  return {
    isActivityEnded,
    isRecruitExpired,
    isChatReadOnly,
    isJoinable,
    chatExpireAt: new Date(chatExpireMs).toISOString(),
  };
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
