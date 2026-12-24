// 混合式毛孩 AI 撒嬌引擎：
// 1. 若伺服器有設定 GEMINI_API_KEY 且未超過單日防爆限額，呼叫 Gemini Flash 產生超有溫度的簡短動物反應
// 2. 若未設定 Key、免費額度滿 (429)、逾時或超過單日限額，自動無縫降級為 0 成本本地撒嬌引擎，永遠不會壞

import { generateLocalPetReply } from "@/lib/petConstants";

interface QuotaRecord {
  dayKey: string;
  count: number;
}

const DAILY_AI_LIMIT_PER_ACTOR = 15;
const actorQuotaMap = new Map<string, QuotaRecord>();

function getTaiwanDayKey(): string {
  const now = new Date(Date.now() + 8 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

function consumeDailyAiQuota(actorKey: string): boolean {
  const dayKey = getTaiwanDayKey();
  const prev = actorQuotaMap.get(actorKey);
  if (!prev || prev.dayKey !== dayKey) {
    actorQuotaMap.set(actorKey, { dayKey, count: 1 });
    return true;
  }
  if (prev.count >= DAILY_AI_LIMIT_PER_ACTOR) {
    return false;
  }
  prev.count += 1;
  return true;
}

async function callGeminiFlash(
  systemPrompt: string,
  userPrompt: string,
  maxOutputTokens = 110
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-flash-lite-latest";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens,
        },
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || "")
        .join("")
        .trim() || "";
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface LobbyPetProfile {
  name: string;
  species: string; // DOG | CAT | OTHER
  breed?: string;
  personality?: string;
  city?: string;
  district?: string;
  ownerName?: string;
  isOwner?: boolean;
  isMaji?: boolean;
}

function getAnimalSound(species: string): string {
  if (species === "CAT") return "喵";
  if (species === "OTHER") return "啾";
  return "汪";
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * 0 成本本地即時反應（進站自動問候、摸摸頭、給零食，以及 AI 降級備援）
 */
export function generateLocalLobbyReaction(
  pet: LobbyPetProfile,
  action: "GREET" | "PAT" | "TREAT" | "CHAT",
  userMessage = ""
): { reply: string; moodEmoji: string } {
  const sound = getAnimalSound(pet.species);
  const p = pet.personality || "";
  const isCat = pet.species === "CAT";
  const isProud = p.includes("傲嬌");
  const isFoodie = p.includes("貪吃");

  if (action === "GREET") {
    const twHour = (new Date().getUTCHours() + 8) % 24;
    const timeGreeting =
      twHour < 11
        ? "早安"
        : twHour < 14
        ? "午安"
        : twHour < 18
        ? "下午好"
        : twHour < 22
        ? "晚安"
        : "這麼晚還沒睡喔";

    if (pet.isMaji) {
      return {
        reply: `${sound}！${timeGreeting}～我是站長馬吉！歡迎回到陪伴總站，先摸摸我的頭放鬆一下，也可以馬上放上你家寶貝來迎賓喔 💛`,
        moodEmoji: "☀️",
      };
    }
    if (!pet.isOwner) {
      const area = [pet.city, pet.district].filter(Boolean).join("");
      return {
        reply: isCat
          ? `（歪頭打量你）${sound}～你是來串門子的鄰居嗎？我是${area ? area + "的" : ""}${pet.name}，勉為其難讓你摸一下喔🐾`
          : `（尾巴搖成電風扇！）${sound}${sound}！${timeGreeting}！我是${area ? area + "的" : ""}${pet.name}，好開心鄰居來看我！🐾`,
        moodEmoji: "🐾",
      };
    }
    if (isCat && isProud) {
      return {
        reply: `（假裝沒看到但偷偷蹭過來）${sound}…${timeGreeting}啦，我才沒有在門口等你，只是剛好路過而已。`,
        moodEmoji: "😼",
      };
    }
    return {
      reply: isCat
        ? `（伸個大懶腰踩奶）${sound}～${timeGreeting}！你終於回來了，快過來讓我蹭蹭你～💛`
        : `（衝過來撲到腳邊狂搖尾巴！）${sound}！${timeGreeting}！${pet.name}一直在總站門口等你回來喔！💛`,
      moodEmoji: "💛",
    };
  }

  if (action === "PAT") {
    const replies = isCat
      ? isProud
        ? [
            `（瞇起眼睛呼嚕呼嚕）${sound}…手勁還算合格啦，再多摸兩下下巴。`,
            `（耳朵往後壓但沒躲開）哼，看在你這麼有誠意，今天特准摸頭三秒！`,
          ]
        : [
            `（發出超大聲呼嚕呼嚕～）${sound}～好舒服喔，再摸摸我耳後嘛 💛`,
            `（翻出軟軟肚皮蹭你的手）最喜歡你摸摸${pet.name}了！`,
          ]
      : [
          `（瞇眼微笑、尾巴甩得啪啪響！）${sound}～最喜歡摸摸頭了，覺得被充電 100%！✨`,
          `（把毛茸茸的頭主動塞進你手心）再多摸一下下嘛～${pet.name}今天超級乖喔！🐾`,
          `（開心到原地轉圈圈！）${sound}${sound}！你的手好溫暖，我還要摸摸～💛`,
        ];
    return { reply: pickRandom(replies), moodEmoji: "🥰" };
  }

  if (action === "TREAT") {
    const replies = isCat
      ? [
          `（鼻子狂嗅！火速吃光）${sound}！！肉泥最棒了～今天勉為其難當你的小甜心！✨`,
          `（舔舔嘴巴滿足洗臉）好吃耶～下次來記得還要帶點心進貢喔！🐟`,
        ]
      : isFoodie
      ? [
          `（眼睛瞬間發光！一口吞下）${sound}${sound}！！太好吃了吧！請問還有第二塊嗎？🤤`,
          `（坐好舉手手討下一口）謝謝零食！你現在是${pet.name}全世界最愛的人！🦴`,
        ]
      : [
          `（咔滋咔滋咬得超開心！）${sound}！謝謝你的愛心零食，${pet.name}吃得好滿足～🦴`,
          `（叼著零食開心地搖尾巴）哇～有肉肉吃！分你一半好心情喔！✨`,
        ];
    return { reply: pickRandom(replies), moodEmoji: "🦴" };
  }

  // CHAT 本地智慧關鍵字備援
  const msg = userMessage.trim();
  if (msg.includes("累") || msg.includes("辛苦") || msg.includes("壓力") || msg.includes("煩")) {
    return {
      reply: isCat
        ? `（安靜跳到你腿上團成一顆球）${sound}～辛苦了，先不要想煩心事，摸摸我的毛休息一下吧 💛`
        : `（輕輕把下巴靠在你膝蓋上）${sound}…今天辛苦你了！${pet.name}就在這裡陪你，深呼吸一下喔 🐾`,
      moodEmoji: "🫂",
    };
  }
  if (msg.includes("吃") || msg.includes("餓") || msg.includes("肉") || msg.includes("飯")) {
    return {
      reply: `（耳朵瞬間豎起來！）${sound}！！聽到「吃」了！你也要記得好好吃飯，順便分我一小口喔 🤤`,
      moodEmoji: "🍖",
    };
  }
  if (msg.includes("愛") || msg.includes("想你") || msg.includes("可愛") || msg.includes("乖")) {
    return {
      reply: isCat
        ? `（耳朵紅紅地別過頭但尾巴翹超高）${sound}…我也是啦，最喜歡你了 💛`
        : `（開心地飛撲舔你臉頰！）${sound}${sound}！${pet.name}也超級超級愛你的！！💖`,
      moodEmoji: "💖",
    };
  }
  if (msg.includes("散步") || msg.includes("出門") || msg.includes("玩")) {
    return {
      reply: `（興奮原地小跑步！）${sound}！要出去玩了嗎？我已經準備好出發囉，帶我去嘛！🐾`,
      moodEmoji: "🌳",
    };
  }

  const generic = isCat
    ? [
        `（歪頭看著你、輕輕眨眼）${sound}～雖然不太懂人類的話，但聽你說話我就覺得好安心喔 🐾`,
        `（用頭頂頂你的手心）${sound}！不管發生什麼事，${pet.name}都在這裡陪著你喔 💛`,
      ]
    : [
        `（歪著頭認真聽、尾巴左右輕搖）${sound}！我都有在聽你說喔，能跟你聊天好開心！🐾`,
        `（開心地蹭蹭你的腳邊）${sound}${sound}！謝謝你來找${pet.name}講話，祝你今天超順利喔 💛`,
      ];

  return { reply: pickRandom(generic), moodEmoji: "🐾" };
}

/**
 * 大廳迎賓毛孩 AI 短撒嬌對話（自動降級＋防爆限流）
 */
export async function generateLobbyPetReply(params: {
  pet: LobbyPetProfile;
  userMessage: string;
  actorKey: string;
}): Promise<{ reply: string; source: "ai" | "local"; moodEmoji: string }> {
  const { pet, userMessage, actorKey } = params;
  const fallback = generateLocalLobbyReaction(pet, "CHAT", userMessage);

  if (!process.env.GEMINI_API_KEY?.trim()) {
    return { ...fallback, source: "local" };
  }

  if (!consumeDailyAiQuota(actorKey)) {
    return { ...fallback, source: "local" };
  }

  const speciesLabel =
    pet.species === "CAT" ? "貓咪" : pet.species === "OTHER" ? "小寵物" : "狗狗";
  const relationHint = pet.isMaji
    ? "你是「台灣寵物終身陪伴總站」的黃金獵犬站長馬吉，親切溫暖歡迎大家。"
    : pet.isOwner
    ? "跟你說話的是你最愛的主人。"
    : `跟你說話的是來總站串門子的友善鄰居（你的飼主是${pet.ownerName || "拔拔麻麻"}）。`;

  const systemPrompt = [
    `你是一隻名叫「${pet.name}」的${pet.breed || speciesLabel}（${speciesLabel}），個性是「${pet.personality || "溫柔愛撒嬌"}」。`,
    relationHint,
    "請用繁體中文（台灣口語）做出「超簡短、療癒、可愛的動物撒嬌或自然互動反應」。",
    "規則：",
    "1. 總字數嚴格控制在 22～45 字以內。",
    "2. 開頭可帶一個簡短的動物動作括號，例如（狂搖尾巴）、（蹭蹭你的手）、（呼嚕呼嚕）。",
    "3. 結尾可加 1 個可愛表情符號（如 🐾 💛 🦴）。",
    "4. 不要講大道理、不要像客服機器人，只要像真實毛孩一樣單純撒嬌回應即可。",
  ].join("\n");

  const aiText = await callGeminiFlash(systemPrompt, userMessage.slice(0, 120), 90);
  if (!aiText) {
    return { ...fallback, source: "local" };
  }

  return {
    reply: aiText.replace(/^["「]|["」]$/g, "").slice(0, 80),
    source: "ai",
    moodEmoji: "✨",
  };
}

/**
 * 彩虹橋過世毛孩數位陪伴 AI 對話（自動降級至 generateLocalPetReply）
 */
export async function generateMemorialAiReply(params: {
  petName: string;
  breed: string;
  personality: string;
  favoriteThing: string;
  catchphrase: string;
  userMessage: string;
  actorKey: string;
}): Promise<{ reply: string; source: "ai" | "local" }> {
  const localReply = generateLocalPetReply({
    petName: params.petName,
    personality: params.personality,
    favoriteThing: params.favoriteThing,
    catchphrase: params.catchphrase,
    userMessage: params.userMessage,
  });

  if (!process.env.GEMINI_API_KEY?.trim()) {
    return { reply: localReply, source: "local" };
  }
  if (!consumeDailyAiQuota(`memorial:${params.actorKey}`)) {
    return { reply: localReply, source: "local" };
  }

  const systemPrompt = [
    `你是已經到彩虹橋當小天使的毛孩「${params.petName}」（${params.breed || "可愛毛孩"}）。`,
    `你的個性是「${params.personality}」，生前最喜歡「${params.favoriteThing}」，口頭禪是「${params.catchphrase}」。`,
    "請用溫柔、撫慰人心、真誠的繁體中文（台灣口語）回覆想念你的家人。",
    "規則：",
    "1. 字數控制在 60～110 字以內。",
    "2. 開頭可帶一個溫柔動作（例如：輕輕靠在你膝蓋上、在雲端搖著尾巴）。",
    "3. 傳達你現在很快樂沒有病痛、一直守護著家人，自然融入你的個性或最愛的事物。",
  ].join("\n");

  const aiText = await callGeminiFlash(systemPrompt, params.userMessage.slice(0, 300), 180);
  if (!aiText) {
    return { reply: localReply, source: "local" };
  }
  return { reply: aiText.slice(0, 260), source: "ai" };
}
