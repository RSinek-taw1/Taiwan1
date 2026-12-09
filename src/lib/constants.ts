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

export function getPublicUserName(user: {
  displayName: string;
  isAnonymous: boolean;
  anonymousCode: string;
}, forceAnonymous = false): string {
  if (forceAnonymous || user.isAnonymous) {
    return `匿名夥伴 #${user.anonymousCode}`;
  }
  return user.displayName;
}
