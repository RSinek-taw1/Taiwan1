// 台灣寵物終身陪伴總站 — 核心常數、全台行政區、分類與彩虹橋設定

export const BRAND = {
  name: "台灣寵物終身陪伴總站",
  shortName: "寵物陪伴總站",
  englishName: "Taiwan Pet Forever",
  spiritQuote:
    "當你在愛寵物的時候，你也回到你小時候最單純的自己，重新把自己愛一遍。",
  subtitle: "用心延續寵物的愛 讓全台灣每一位飼主能更好地愛著身邊的寵物",
  directorName: "馬吉",
  directorPhoto: "/icons/maji-director.jpg",
  logoPhoto: "/icons/pet-station-logo.jpg",
  shareMessage:
    "🐾 當你在愛寵物的時候，你也回到小時候最單純的自己，重新把自己愛一遍。來「台灣寵物終身陪伴總站」一起互助照顧毛孩、體驗時空回憶照相館吧！",
} as const;

export const TIME_TRAVEL_OWNER_AGES = [
  { id: "child_6", label: "6歲童年", emoji: "🎒", prompt: "a cute innocent 6-year-old Taiwanese child" },
  { id: "teen_16", label: "16歲青春", emoji: "🎓", prompt: "a bright gentle 16-year-old Taiwanese teenager" },
  { id: "now", label: "現在的我", emoji: "🌿", prompt: "the person at their current age as shown in the reference photo" },
  { id: "elder_70", label: "70歲一起變老", emoji: "🤍", prompt: "a warm smiling 70-year-old silver-haired version of the person" },
] as const;

export const TIME_TRAVEL_PET_AGES = [
  { id: "puppy_3m", label: "3個月小奶狗", emoji: "🍼", prompt: "a tiny adorable 3-month-old baby puppy version of this pet" },
  { id: "adult", label: "活力壯年", emoji: "☀️", prompt: "a healthy joyful adult version of this pet" },
  { id: "senior", label: "溫柔老寶貝", emoji: "🧣", prompt: "a gentle wise senior version of this pet with soft white muzzle fur" },
  { id: "angel", label: "彩虹橋小天使", emoji: "🌈", prompt: "a serene glowing angel version of this pet with delicate translucent light wings" },
] as const;

export const TIME_TRAVEL_SCENES = [
  { id: "alley", label: "台灣夕陽老巷口", emoji: "🌇", bgUrl: "/banners/neighborhood-care.jpg", prompt: "a nostalgic Taiwanese red-brick neighborhood corner with warm golden-hour sunset light" },
  { id: "living", label: "溫暖木屋客廳", emoji: "🏡", bgUrl: "/banners/lobby-hero.jpg", prompt: "a sunlit cozy honey-wood cottage living room with a woven rug and potted plants" },
  { id: "rainbow", label: "彩虹橋花海", emoji: "🌈", bgUrl: "/banners/rainbow-bridge.jpg", prompt: "a peaceful pastel rainbow arch over sunlit wildflower meadows and soft clouds" },
  { id: "park", label: "童年公園夕陽", emoji: "🌳", bgUrl: "/banners/neighborhood-care.jpg", prompt: "a sunlit Taiwanese neighborhood park bench under big banyan trees at golden hour" },
] as const;

export const TIME_TRAVEL_STYLES = [
  { id: "storybook", label: "溫暖繪本風", emoji: "🎨", prompt: "cozy Japanese/Taiwanese storybook gouache illustration, warm soft brush texture" },
  { id: "polaroid", label: "復古底片拍立得", emoji: "📷", prompt: "warm nostalgic 1990s analog film photography, soft sunlight grain, authentic candid moment" },
  { id: "watercolor", label: "夢幻療癒水彩", emoji: "✨", prompt: "soft dreamy pastel watercolor illustration, gentle glowing atmosphere" },
] as const;

export const TAIWAN_DISTRICTS: Record<string, string[]> = {
  台北市: [
    "中正區", "大同區", "中山區", "松山區", "大安區", "萬華區",
    "信義區", "士林區", "北投區", "內湖區", "南港區", "文山區",
  ],
  新北市: [
    "板橋區", "三重區", "中和區", "永和區", "新莊區", "新店區",
    "土城區", "蘆洲區", "汐止區", "樹林區", "淡水區", "林口區",
    "三峽區", "鶯歌區", "五股區", "泰山區", "瑞芳區",
  ],
  基隆市: ["仁愛區", "信義區", "中正區", "中山區", "安樂區", "暖暖區", "七堵區"],
  桃園市: [
    "桃園區", "中壢區", "平鎮區", "八德區", "楊梅區", "蘆竹區",
    "龜山區", "龍潭區", "大溪區", "大園區", "觀音區", "新屋區",
  ],
  新竹市: ["東區", "北區", "香山區"],
  新竹縣: ["竹北市", "竹東鎮", "新埔鎮", "關西鎮", "湖口鄉", "新豐鄉", "寶山鄉"],
  苗栗縣: ["苗栗市", "頭份市", "竹南鎮", "苑裡鎮", "通霄鎮", "後龍鎮"],
  台中市: [
    "西屯區", "北屯區", "南屯區", "西區", "北區", "南區", "東區", "中區",
    "豐原區", "大里區", "太平區", "烏日區", "沙鹿區", "潭子區", "大雅區", "清水區",
  ],
  彰化縣: ["彰化市", "員林市", "鹿港鎮", "和美鎮", "溪湖鎮", "田中鎮", "北斗鎮"],
  南投縣: ["南投市", "草屯鎮", "埔里鎮", "竹山鎮", "集集鎮", "名間鄉"],
  雲林縣: ["斗六市", "虎尾鎮", "斗南鎮", "西螺鎮", "北港鎮", "土庫鎮"],
  嘉義市: ["東區", "西區"],
  嘉義縣: ["太保市", "朴子市", "民雄鄉", "水上鄉", "中埔鄉", "新港鄉"],
  台南市: [
    "東區", "中西區", "北區", "南區", "安平區", "安南區",
    "永康區", "歸仁區", "新化區", "仁德區", "善化區", "新市區", "新營區",
  ],
  高雄市: [
    "左營區", "鼓山區", "三民區", "苓雅區", "前鎮區", "新興區", "前金區", "鹽埕區",
    "鳳山區", "楠梓區", "小港區", "仁武區", "岡山區", "橋頭區", "旗山區",
  ],
  屏東縣: ["屏東市", "潮州鎮", "東港鎮", "恆春鎮", "內埔鄉", "萬丹鄉"],
  宜蘭縣: ["宜蘭市", "羅東鎮", "礁溪鄉", "頭城鎮", "冬山鄉", "蘇澳鎮"],
  花蓮縣: ["花蓮市", "吉安鄉", "新城鄉", "壽豐鄉", "玉里鎮", "鳳林鎮"],
  台東縣: ["台東市", "卑南鄉", "鹿野鄉", "關山鎮", "池上鄉", "成功鎮"],
  澎湖縣: ["馬公市", "湖西鄉", "白沙鄉", "西嶼鄉"],
  金門縣: ["金城鎮", "金湖鎮", "金沙鎮", "金寧鄉"],
  連江縣: ["南竿鄉", "北竿鄉", "莒光鄉", "東引鄉"],
};

export interface CareRequestTypeInfo {
  id: string;
  label: string;
  shortLabel: string;
  emoji: string;
  isEmergency: boolean;
  badgeClass: string;
  desc: string;
}

export const CARE_REQUEST_TYPES: CareRequestTypeInfo[] = [
  {
    id: "SOS_LOST",
    label: "🚨 緊急 SOS・狗狗走失協尋",
    shortLabel: "走失協尋",
    emoji: "🚨",
    isEmergency: true,
    badgeClass: "bg-rose-600 text-white",
    desc: "請周邊飼主立刻幫忙留意協尋！",
  },
  {
    id: "SOS_RESCUE",
    label: "🆘 緊急 SOS・急難狗狗救援",
    shortLabel: "急難救援",
    emoji: "🆘",
    isEmergency: true,
    badgeClass: "bg-red-600 text-white",
    desc: "發現受傷受困狗狗，急需現場或送醫支援！",
  },
  {
    id: "CARE_WALK",
    label: "🐕 臨時到府遛狗散步",
    shortLabel: "到府遛狗",
    emoji: "🐕",
    isEmergency: false,
    badgeClass: "bg-orange-400 text-stone-950",
    desc: "加班、臨時外出，請同區飼主幫忙帶毛孩放風",
  },
  {
    id: "CARE_FEED",
    label: "🥣 到府餵食・換水陪玩",
    shortLabel: "到府餵食",
    emoji: "🥣",
    isEmergency: false,
    badgeClass: "bg-amber-300 text-stone-950",
    desc: "家中已有監視器，請信任鄰居到府餵飯換水",
  },
  {
    id: "CARE_VET",
    label: "🏥 協助送醫・陪看動物醫院",
    shortLabel: "陪看醫生",
    emoji: "🏥",
    isEmergency: false,
    badgeClass: "bg-emerald-300 text-stone-950",
    desc: "臨時狀況需要協助帶去指定或推薦動物醫院",
  },
  {
    id: "CARE_MULTI_DAY",
    label: "📅 多日接力・大家分天數照顧",
    shortLabel: "分天照顧",
    emoji: "📅",
    isEmergency: false,
    badgeClass: "bg-sky-300 text-stone-950",
    desc: "出差／住院多天，由多位同區飼主分天認領接力",
  },
];

export function getCareTypeInfo(typeId: string): CareRequestTypeInfo {
  return (
    CARE_REQUEST_TYPES.find((t) => t.id === typeId) ?? CARE_REQUEST_TYPES[2]
  );
}

export const RESOURCE_SECTIONS = [
  {
    id: "VET",
    label: "動物醫院推薦",
    emoji: "🏥",
    desc: "臨時就醫不慌張！全台飼主實推友善醫院與 24H 急診資訊",
    accent: "bg-emerald-300 text-stone-950",
  },
  {
    id: "FOOD",
    label: "寵物飼料評比",
    emoji: "🍖",
    desc: "腸胃敏感、高齡犬、挑嘴狗怎麼選？真實飼主開箱分享",
    accent: "bg-amber-300 text-stone-950",
  },
  {
    id: "HOME",
    label: "寵物居家空間",
    emoji: "🛋️",
    desc: "防滑地板、護欄、監視器擺位與高齡犬無障礙居家討論",
    accent: "bg-orange-300 text-stone-950",
  },
  {
    id: "ADOPT",
    label: "領養資訊專區",
    emoji: "🏠",
    desc: "以領養代替購買，幫等家的浪浪找到一輩子的溫暖家人",
    accent: "bg-sky-300 text-stone-950",
  },
  {
    id: "FUNDRAISE",
    label: "急難救助討論",
    emoji: "💝",
    desc: "急難醫療與救難資訊公開討論、轉介合法公益協會與醫院專案",
    accent: "bg-rose-300 text-stone-950",
  },
] as const;

export interface CharityMerchItem {
  code: string;
  name: string;
  emoji: string;
  price: number;
  tag: string;
  bgClass: string;
  desc: string;
  fundPurpose: string;
}

export const CHARITY_MERCH_ITEMS: CharityMerchItem[] = [
  {
    code: "MAJI-TOTE-01",
    name: "馬吉夕陽微笑・厚磅散步帆布袋",
    emoji: "🛍️",
    price: 390,
    tag: "站長人氣款",
    bgClass: "from-amber-200 to-orange-200",
    desc: "可裝撿便袋、水壺與牽繩，超耐髒米白厚磅帆布，印有暖心站長馬吉插畫。",
    fundPurpose: "義賣結餘全數撥入「急難狗狗醫療與飼料急救金」",
  },
  {
    code: "PAW-TAG-02",
    name: "毛孩安心夜光・防走失反光吊牌",
    emoji: "🐾",
    price: 220,
    tag: "夜間散步必備",
    bgClass: "from-sky-200 to-indigo-200",
    desc: "夜間高亮反光肉球造型，背面可手寫飼主電話與 SOS 聯絡方式。",
    fundPurpose: "每售出 1 個可贊助 1 隻浪浪 3 天份營養飼料",
  },
  {
    code: "GOLDEN-PIN-03",
    name: "軟萌黃金獵犬・琺瑯刺繡胸針組",
    emoji: "🐶",
    price: 280,
    tag: "限量可愛周邊",
    bgClass: "from-rose-200 to-pink-200",
    desc: "一組 2 入（微笑坐姿＋搖尾巴肉球），別在包包上立刻認出同好飼主！",
    fundPurpose: "搭配合作公益團體義賣，累積全台急難救護基金",
  },
  {
    code: "SOS-FEED-04",
    name: "浪浪急救飼料・暖心認購應援券",
    emoji: "🥣",
    price: 300,
    tag: "公益應援",
    bgClass: "from-emerald-200 to-teal-200",
    desc: "由合作合法動保協會統一採購犬用飼料與罐頭，定期公開發放紀錄。",
    fundPurpose: "100% 轉交合作合法公益團體用於急難安置毛孩",
  },
  {
    code: "RAINBOW-BOOK-05",
    name: "彩虹橋星空・毛孩時光紀念手帳",
    emoji: "🌈",
    price: 350,
    tag: "療癒珍藏",
    bgClass: "from-violet-200 to-purple-200",
    desc: "內含爪印留存頁與成長照片貼頁，溫柔珍藏毛孩陪伴的每一天。",
    fundPurpose: "部分盈餘支持高齡受棄犬安寧照護專案",
  },
];

export const PET_PERSONALITIES = [
  "溫柔黏人",
  "貪吃活潑",
  "忠心守護",
  "傲嬌可愛",
] as const;

/**
 * 彩虹橋數位永生毛孩暖心回覆生成器（零費用即刻可用；若設定 GEMINI_API_KEY 則由 API 自動升級為 AI 回覆）
 */
export function generateLocalPetReply(params: {
  petName: string;
  personality: string;
  favoriteThing: string;
  catchphrase: string;
  userMessage: string;
}): string {
  const { petName, personality, favoriteThing, catchphrase, userMessage } = params;
  const msg = userMessage.trim();

  if (msg.includes("想你") || msg.includes("思念") || msg.includes("難過") || msg.includes("哭")) {
    return `（輕輕把毛茸茸的頭靠在你膝蓋上）不要哭喔，我其實一直都在你身邊呀！在彩虹橋這裡有好多${favoriteThing}，完全不會痛了。你記得要好好吃飯、好好睡覺，我會一直在雲端搖著尾巴等你喔！${catchphrase}`;
  }
  if (msg.includes("吃") || msg.includes("零食") || msg.includes("餓") || msg.includes("飯")) {
    return `（耳朵瞬間豎起來，尾巴甩得像電風扇！）聽到關鍵字了！我最愛的就是${favoriteThing}～你今天有吃飽嗎？幫我多吃一口好吃的，這樣我隔著雲朵也能聞到香味喔！汪！`;
  }
  if (msg.includes("散步") || msg.includes("天氣") || msg.includes("出去") || msg.includes("太陽")) {
    return `今天的風好舒服對不對？以前跟你一起出門散步是我最幸福的時光！現在每次起微風、曬到暖暖的太陽，就是${petName}在偷舔你的手喔！${catchphrase}`;
  }
  if (msg.includes("對不起") || msg.includes("抱歉") || msg.includes("後悔")) {
    return `（用濕濕的鼻子頂頂你的手心）笨主人，不要說對不起啦！你已經給了我全世界最棒的家和滿滿的愛，當你的毛孩是我這輩子最驕傲的事。我一點都不怪你，我超級愛你！`;
  }

  const toneMap: Record<string, string> = {
    溫柔黏人: `（安靜地依偎在你腳邊）我聽到了喔！無論你今天過得累不累，回來這裡跟${petName}說說話就好。我會一直用最溫柔的眼神守著你。${catchphrase}`,
    貪吃活潑: `（開心地原地轉了兩圈！）汪汪！謝謝你今天又來看我～我在這裡交了好多狗狗朋友，大家一起分享${favoriteThing}，但我心裡的第一名永遠只有你！${catchphrase}`,
    忠心守護: `（挺起胸膛、眼神堅定地望著你）放心吧，我還在這裡當你的小小守護神！每天都有乖乖看著你出門、看著你平安回家喔。${catchphrase}`,
    傲嬌可愛: `（嘴上哼了一聲，但尾巴已經誠實地搖超快）算你有良心記得來看我啦！好啦，看在你這麼想我的份上，今天特別讓你摸摸我的肚皮～${catchphrase}`,
  };

  return (
    toneMap[personality] ??
    `（開心地搖著尾巴跑向你）謝謝你還記得${petName}！我在彩虹橋過得很好，隨時都可以回來跟我聊天喔。${catchphrase}`
  );
}
