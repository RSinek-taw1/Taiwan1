import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  BRAND,
  TIME_TRAVEL_OWNER_AGES,
  TIME_TRAVEL_PET_AGES,
  TIME_TRAVEL_SCENES,
  TIME_TRAVEL_STYLES,
} from "@/lib/petConstants";

interface QuotaRecord {
  dayKey: string;
  count: number;
}

const DAILY_LIMIT = 4;
const quotaMap = new Map<string, QuotaRecord>();

function getTaiwanDayKey(): string {
  return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function consumeQuota(actorKey: string): boolean {
  const dayKey = getTaiwanDayKey();
  const prev = quotaMap.get(actorKey);
  if (!prev || prev.dayKey !== dayKey) {
    quotaMap.set(actorKey, { dayKey, count: 1 });
    return true;
  }
  if (prev.count >= DAILY_LIMIT) return false;
  prev.count += 1;
  return true;
}

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!m) return null;
  return { mimeType: m[1], data: m[2] };
}

async function generateTimeTravelWhisper(params: {
  petName: string;
  ownerAgeLabel: string;
  petAgeLabel: string;
  sceneLabel: string;
  caption: string;
}): Promise<string> {
  const fallback = `不管是「${params.ownerAgeLabel}」還是現在的你，${params.petName}最喜歡的就是在${params.sceneLabel}緊緊靠在你身邊，重新把你愛一遍喔 💛`;
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return fallback;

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
          parts: [
            {
              text: [
                `你是飼主最心愛的毛孩「${params.petName}」，正在與主人展開一場穿越時空的溫馨合影。`,
                "核心精神：「當你在愛寵物的時候，你也回到你小時候最單純的自己，重新把自己愛一遍。」",
                "請用毛孩溫柔第一人稱，以繁體中文（台灣口語）寫一句 25～48 字的跨時空悄悄話給主人，可以帶 1 個可愛表情符號，溫暖療癒不說教。",
              ].join("\n"),
            },
          ],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `主人選擇的年紀：${params.ownerAgeLabel}；毛孩年紀：${params.petAgeLabel}；場景：${params.sceneLabel}；主人留下的話：「${params.caption || "謝謝你一直陪著我"}」。請回覆一句跨時空悄悄話：`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 100,
        },
      }),
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text || "")
      .join("")
      .trim();
    return text && text.length >= 6 ? text.slice(0, 120) : fallback;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

async function tryGeminiNativeImageGen(params: {
  ownerPhoto?: string;
  petPhoto?: string;
  promptText: string;
}): Promise<string | null> {
  const apiKey =
    process.env.GEMINI_IMAGE_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const models = [
    process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-3.1-flash-image",
    "gemini-2.5-flash-image",
  ];

  const parts: Array<Record<string, unknown>> = [];
  if (params.ownerPhoto) {
    const parsed = parseDataUrl(params.ownerPhoto);
    if (parsed) {
      parts.push({ inlineData: { mimeType: parsed.mimeType, data: parsed.data } });
    }
  }
  if (params.petPhoto) {
    const parsed = parseDataUrl(params.petPhoto);
    if (parsed) {
      parts.push({ inlineData: { mimeType: parsed.mimeType, data: parsed.data } });
    }
  }
  parts.push({ text: params.promptText });

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseModalities: ["IMAGE", "TEXT"],
          },
        }),
      });
      if (!res.ok) continue;
      const json = await res.json();
      const outParts = json?.candidates?.[0]?.content?.parts || [];
      const imgPart = outParts.find(
        (p: { inlineData?: { data?: string; mimeType?: string } }) =>
          p.inlineData?.data
      );
      if (imgPart?.inlineData?.data) {
        const mime = imgPart.inlineData.mimeType || "image/png";
        return `data:${mime};base64,${imgPart.inlineData.data}`;
      }
    } catch {
      // fallback smoothly to next model or Polaroid Hybrid engine
    } finally {
      clearTimeout(timer);
    }
  }

  return null;
}

const FEATURED_STARTER_MEMORIES = [
  {
    id: "starter-childhood-maji",
    petName: "馬吉",
    ownerAgeLabel: "6歲童年",
    petAgeLabel: "活力壯年",
    sceneLabel: "童年公園夕陽",
    styleLabel: "溫暖繪本風",
    caption: "如果 6 歲有點孤單的我，放學後也有馬吉在夕陽公園等我就好了。",
    aiWhisper: "汪！不管你現在長得多大，在我眼裡你永遠是那個需要被緊緊抱住的單純小孩喔 💛",
    imageUrl: "/time-travel/sample-childhood.jpg",
    generationMode: "AI_IMAGE",
    isPublic: true,
    likesCount: 28,
    createdAt: "2026-12-25T10:00:00.000Z",
    authorName: "站長馬吉",
    isStarter: true,
  },
  {
    id: "starter-puppy-memory",
    petName: "豆豆",
    ownerAgeLabel: "現在的我",
    petAgeLabel: "3個月小奶狗",
    sceneLabel: "溫暖木屋客廳",
    styleLabel: "溫暖繪本風",
    caption: "好想再抱一次你剛來我家時，小小一隻窩在懷裡睡著的樣子。",
    aiWhisper: "喵汪～現在的我雖然變大隻了，但只要靠在你懷裡，我永遠是你的小奶狗呀 🐾",
    imageUrl: "/time-travel/sample-puppy.jpg",
    generationMode: "AI_IMAGE",
    isPublic: true,
    likesCount: 19,
    createdAt: "2026-12-25T09:00:00.000Z",
    authorName: "暖心飼主示範",
    isStarter: true,
  },
];

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id || null;

  let myPets: Array<{ id: string; name: string; avatarUrl: string; breed: string }> = [];
  let dbMemories: Array<{
    id: string;
    petName: string;
    ownerAgeLabel: string;
    petAgeLabel: string;
    sceneLabel: string;
    styleLabel: string;
    caption: string;
    aiWhisper: string;
    imageUrl: string;
    generationMode: string;
    isPublic: boolean;
    likesCount: number;
    createdAt: Date;
    user: { displayName: string };
  }> = [];

  try {
    [myPets, dbMemories] = await Promise.all([
      userId
        ? prisma.pet.findMany({
            where: { ownerId: userId },
            orderBy: { createdAt: "asc" },
            take: 10,
            select: { id: true, name: true, avatarUrl: true, breed: true },
          })
        : Promise.resolve([]),
      prisma.timeTravelMemory.findMany({
        where: userId
          ? { OR: [{ isPublic: true }, { userId }] }
          : { isPublic: true },
        orderBy: { createdAt: "desc" },
        take: 24,
        include: {
          user: { select: { displayName: true } },
        },
      }),
    ]);
  } catch (err) {
    console.error("[GET /api/time-travel] fallback:", err);
  }

  const formatted = dbMemories.map((m) => ({
    id: m.id,
    petName: m.petName,
    ownerAgeLabel: m.ownerAgeLabel,
    petAgeLabel: m.petAgeLabel,
    sceneLabel: m.sceneLabel,
    styleLabel: m.styleLabel,
    caption: m.caption,
    aiWhisper: m.aiWhisper,
    imageUrl: m.imageUrl,
    generationMode: m.generationMode,
    isPublic: m.isPublic,
    likesCount: m.likesCount,
    createdAt: m.createdAt.toISOString(),
    authorName: m.user?.displayName || "愛毛孩飼主",
    isStarter: false,
  }));

  return NextResponse.json({
    isLoggedIn: Boolean(userId),
    myPets: myPets.map((p) => ({
      ...p,
      avatarUrl: p.avatarUrl || BRAND.logoPhoto,
    })),
    memories: [...formatted, ...FEATURED_STARTER_MEMORIES],
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id || null;
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "請求格式錯誤" }, { status: 400 });
  }

  const mode = String(body.mode || "GENERATE").toUpperCase();

  // 模式 1：生成時空回憶（自動優先嘗試真 AI 生圖，額度不足無縫降級為「Gemini 時空情書 + 拍立得雙照片時空明信片」）
  if (mode === "GENERATE") {
    const actorKey =
      userId ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "tt-anon";
    if (!consumeQuota(actorKey)) {
      return NextResponse.json(
        { error: "今天已經穿梭時空 4 次囉！明天再來留存更多美好回憶吧 💛" },
        { status: 429 }
      );
    }

    const petName = String(body.petName || "我的寶貝").trim().slice(0, 24) || "我的寶貝";
    const ownerAge =
      TIME_TRAVEL_OWNER_AGES.find((a) => a.id === body.ownerAgeId) ||
      TIME_TRAVEL_OWNER_AGES[0];
    const petAge =
      TIME_TRAVEL_PET_AGES.find((a) => a.id === body.petAgeId) ||
      TIME_TRAVEL_PET_AGES[0];
    const scene =
      TIME_TRAVEL_SCENES.find((s) => s.id === body.sceneId) ||
      TIME_TRAVEL_SCENES[0];
    const style =
      TIME_TRAVEL_STYLES.find((s) => s.id === body.styleId) ||
      TIME_TRAVEL_STYLES[0];
    const caption = String(body.caption || "").trim().slice(0, 120);

    const promptText = [
      `Create a deeply heartwarming, nostalgic portrait uniting ${ownerAge.prompt} and ${petAge.prompt} (named ${petName}) together in ${scene.prompt}.`,
      `Style: ${style.prompt}.`,
      `Keep facial likeness and fur markings faithful to the provided reference photos.`,
      `Emotion: pure unconditional love, gentle warm hug, healing the inner child. NO text, NO letters, NO watermarks.`,
    ].join(" ");

    const [aiWhisper, generatedImageUrl] = await Promise.all([
      generateTimeTravelWhisper({
        petName,
        ownerAgeLabel: ownerAge.label,
        petAgeLabel: petAge.label,
        sceneLabel: scene.label,
        caption,
      }),
      tryGeminiNativeImageGen({
        ownerPhoto: typeof body.ownerPhoto === "string" ? body.ownerPhoto : undefined,
        petPhoto: typeof body.petPhoto === "string" ? body.petPhoto : undefined,
        promptText,
      }),
    ]);

    return NextResponse.json({
      generationMode: generatedImageUrl ? "AI_IMAGE" : "POLAROID_HYBRID",
      generatedImageUrl,
      aiWhisper,
      promptText,
      ownerAgeLabel: ownerAge.label,
      petAgeLabel: petAge.label,
      sceneLabel: scene.label,
      styleLabel: style.label,
      sceneBgUrl: scene.bgUrl,
    });
  }

  // 模式 2：收藏／發布到全站時空回憶牆
  if (mode === "SAVE") {
    if (!userId) {
      return NextResponse.json(
        { error: "請先領取訪客通行證或登入 Google，就能把這張時空回憶永久珍藏喔！" },
        { status: 401 }
      );
    }

    const imageUrl = String(body.imageUrl || "");
    if (!imageUrl || imageUrl.length > 900000) {
      return NextResponse.json(
        { error: "時空合影圖檔過大或未完成，請重新生成一次" },
        { status: 400 }
      );
    }

    const created = await prisma.timeTravelMemory.create({
      data: {
        userId,
        petId: body.petId ? String(body.petId) : null,
        petName: String(body.petName || "我的寶貝").slice(0, 24),
        ownerAgeLabel: String(body.ownerAgeLabel || "6歲童年").slice(0, 24),
        petAgeLabel: String(body.petAgeLabel || "3個月小奶狗").slice(0, 24),
        sceneLabel: String(body.sceneLabel || "台灣夕陽老巷口").slice(0, 24),
        styleLabel: String(body.styleLabel || "溫暖繪本風").slice(0, 24),
        caption: String(body.caption || "").slice(0, 120),
        aiWhisper: String(body.aiWhisper || "").slice(0, 160),
        imageUrl,
        generationMode:
          body.generationMode === "AI_IMAGE" ? "AI_IMAGE" : "POLAROID_HYBRID",
        isPublic: Boolean(body.isPublic ?? true),
      },
    });

    return NextResponse.json({ id: created.id, ok: true }, { status: 201 });
  }

  return NextResponse.json({ error: "未知的操作模式" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const id = String(body?.id || "");
  if (!id || id.startsWith("starter-")) {
    return NextResponse.json({ ok: true });
  }
  try {
    const updated = await prisma.timeTravelMemory.update({
      where: { id },
      data: { likesCount: { increment: 1 } },
      select: { likesCount: true },
    });
    return NextResponse.json({ ok: true, likesCount: updated.likesCount });
  } catch {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
}
