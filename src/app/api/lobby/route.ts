import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/lib/petConstants";
import {
  generateLobbyPetReply,
  generateLocalLobbyReaction,
  type LobbyPetProfile,
} from "@/lib/petAi";

export interface LobbyInteractionDTO {
  id: string;
  petId: string;
  petName: string;
  petAvatarUrl: string;
  actorName: string;
  actorCity: string;
  action: "PAT" | "TREAT" | "CHAT";
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface LobbyPetDTO {
  id: string;
  name: string;
  species: string;
  breed: string;
  avatarUrl: string;
  personality: string;
  city: string;
  district: string;
  ownerName: string;
  isOwner: boolean;
  isMaji: boolean;
  allowLobbyChat: boolean;
  lobbyPatCount: number;
  lobbyTreatCount: number;
  greeting: string;
  moodEmoji: string;
}

const MAJI_PET: Omit<LobbyPetDTO, "greeting" | "moodEmoji"> = {
  id: "maji-director",
  name: BRAND.directorName,
  species: "DOG",
  breed: "黃金獵犬站長",
  avatarUrl: BRAND.directorPhoto,
  personality: "溫柔黏人・暖心迎賓",
  city: "全台灣",
  district: "總站大廳",
  ownerName: "陪伴總站",
  isOwner: false,
  isMaji: true,
  allowLobbyChat: true,
  lobbyPatCount: 99,
  lobbyTreatCount: 88,
};

function withGreeting(pet: Omit<LobbyPetDTO, "greeting" | "moodEmoji">): LobbyPetDTO {
  const g = generateLocalLobbyReaction(pet, "GREET");
  return {
    ...pet,
    greeting: g.reply,
    moodEmoji: g.moodEmoji,
  };
}

/**
 * GET /api/lobby
 * 取得大廳接待處資料：使用者自己的毛孩 + 站長馬吉 + 開放互動的鄰居毛孩
 */
export async function GET() {
  const session = await auth();
  const userId = session?.user?.id || null;
  const isGuest =
    (session?.user as { provider?: string } | undefined)?.provider === "guest";

  let myRawPets: Array<{
    id: string;
    name: string;
    species: string;
    breed: string;
    avatarUrl: string;
    personality: string;
    city: string;
    district: string;
    allowLobbyChat: boolean;
    lobbyPatCount: number;
    lobbyTreatCount: number;
    owner: { displayName: string } | null;
  }> = [];
  let neighborRawPets: typeof myRawPets = [];

  try {
    [myRawPets, neighborRawPets] = await Promise.all([
      userId
        ? prisma.pet.findMany({
            where: { ownerId: userId, isPassedAway: false },
            orderBy: { createdAt: "asc" },
            take: 10,
            include: {
              owner: { select: { displayName: true } },
            },
          })
        : Promise.resolve([]),
      prisma.pet.findMany({
        where: {
          isPassedAway: false,
          allowLobbyChat: true,
          ...(userId ? { ownerId: { not: userId } } : {}),
        },
        orderBy: { updatedAt: "desc" },
        take: 18,
        include: {
          owner: { select: { displayName: true } },
        },
      }),
    ]);
  } catch (err) {
    console.error("[GET /api/lobby] DB fallback to Maji:", err);
  }

  const myPets: LobbyPetDTO[] = myRawPets.map((p) =>
    withGreeting({
      id: p.id,
      name: p.name,
      species: p.species || "DOG",
      breed: p.breed || "米克斯",
      avatarUrl: p.avatarUrl || BRAND.logoPhoto,
      personality: p.personality || "溫柔黏人",
      city: p.city || "台北市",
      district: p.district || "",
      ownerName: p.owner?.displayName || "飼主",
      isOwner: true,
      isMaji: false,
      allowLobbyChat: p.allowLobbyChat,
      lobbyPatCount: p.lobbyPatCount,
      lobbyTreatCount: p.lobbyTreatCount,
    })
  );

  const neighborPets: LobbyPetDTO[] = neighborRawPets.map((p) =>
    withGreeting({
      id: p.id,
      name: p.name,
      species: p.species || "DOG",
      breed: p.breed || "米克斯",
      avatarUrl: p.avatarUrl || BRAND.logoPhoto,
      personality: p.personality || "活潑親人",
      city: p.city || "台北市",
      district: p.district || "",
      ownerName: p.owner?.displayName || "愛狗鄰居",
      isOwner: false,
      isMaji: false,
      allowLobbyChat: p.allowLobbyChat,
      lobbyPatCount: p.lobbyPatCount,
      lobbyTreatCount: p.lobbyTreatCount,
    })
  );

  const myPetIds = myRawPets.map((p) => p.id);
  let recentInteractions: LobbyInteractionDTO[] = [];
  let unreadInteractionCount = 0;

  if (myPetIds.length > 0) {
    try {
      const [recentInteractionsRaw, unreadCount] = await Promise.all([
        prisma.petLobbyInteraction.findMany({
          where: { petId: { in: myPetIds } },
          orderBy: { createdAt: "desc" },
          take: 15,
          include: {
            pet: { select: { id: true, name: true, avatarUrl: true } },
          },
        }),
        prisma.petLobbyInteraction.count({
          where: { petId: { in: myPetIds }, isRead: false },
        }),
      ]);

      unreadInteractionCount = unreadCount;
      recentInteractions = recentInteractionsRaw.map((item) => ({
        id: item.id,
        petId: item.petId,
        petName: item.pet.name,
        petAvatarUrl: item.pet.avatarUrl || BRAND.logoPhoto,
        actorName: item.actorName || "暖心鄰居",
        actorCity: item.actorCity || "",
        action:
          item.action === "TREAT" || item.action === "CHAT"
            ? item.action
            : "PAT",
        message: item.message || "",
        isRead: item.isRead,
        createdAt: item.createdAt.toISOString(),
      }));
    } catch {
      // 尚未建立互動表時優雅降級，不影響大廳主畫面
    }
  }

  return NextResponse.json({
    isLoggedIn: Boolean(userId),
    isGuest,
    aiEnabled: Boolean(process.env.GEMINI_API_KEY?.trim()),
    maji: withGreeting(MAJI_PET),
    myPets,
    neighborPets,
    recentInteractions,
    unreadInteractionCount,
  });
}

/**
 * PATCH /api/lobby
 * 飼主將「鄰居摸摸／零食／打招呼」溫馨通知全部標記為已讀
 */
export async function PATCH() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ ok: true });
  }

  const myPets = await prisma.pet.findMany({
    where: { ownerId: userId },
    select: { id: true },
  });
  const myPetIds = myPets.map((p) => p.id);
  if (myPetIds.length > 0) {
    await prisma.petLobbyInteraction.updateMany({
      where: { petId: { in: myPetIds }, isRead: false },
      data: { isRead: true },
    });
  }
  return NextResponse.json({ ok: true });
}

/**
 * POST /api/lobby
 * 大廳毛孩互動：
 * - action: "PAT" | "TREAT"（0 成本即時撒嬌＋累加資料庫次數）
 * - action: "CHAT"（呼叫 Gemini AI 簡短撒嬌回覆，自動降級備援）
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id || null;
  const body = await req.json().catch(() => null);

  const action = String(body?.action || "CHAT").toUpperCase();
  const petId = String(body?.petId || "maji-director").trim();
  const message = String(body?.message || "").trim().slice(0, 120);

  let profile: LobbyPetProfile = { ...MAJI_PET };
  let dbPetId: string | null = null;
  let patCount = MAJI_PET.lobbyPatCount;
  let treatCount = MAJI_PET.lobbyTreatCount;

  if (petId === "local-guest-pet" && body?.customPet) {
    // 未登入訪客在瀏覽器暫存的自訂毛孩
    profile = {
      name: String(body.customPet.name || "寶貝").slice(0, 30),
      species: String(body.customPet.species || "DOG"),
      breed: String(body.customPet.breed || "可愛毛孩").slice(0, 30),
      personality: String(body.customPet.personality || "溫柔黏人").slice(0, 60),
      isOwner: true,
      isMaji: false,
    };
    patCount = 0;
    treatCount = 0;
  } else if (petId !== "maji-director") {
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
      include: { owner: { select: { displayName: true } } },
    });
    if (!pet || (!pet.allowLobbyChat && pet.ownerId !== userId)) {
      return NextResponse.json(
        { error: "這隻毛孩目前休息中，換隻毛孩打招呼吧！" },
        { status: 404 }
      );
    }
    dbPetId = pet.id;
    patCount = pet.lobbyPatCount;
    treatCount = pet.lobbyTreatCount;
    profile = {
      name: pet.name,
      species: pet.species || "DOG",
      breed: pet.breed || "米克斯",
      personality: pet.personality || "溫柔黏人",
      city: pet.city,
      district: pet.district,
      ownerName: pet.owner?.displayName || "飼主",
      isOwner: Boolean(userId && pet.ownerId === userId),
      isMaji: false,
    };
  }

  // 輔助函式：當鄰居／訪客與別人的毛孩互動時，寫入溫馨通知給飼主
  async function recordNeighborInteraction(
    interactionAction: "PAT" | "TREAT" | "CHAT",
    interactionMsg = ""
  ) {
    if (!dbPetId || profile.isOwner) return;
    try {
      let actorName = "暖心愛狗訪客";
      let actorCity = "";
      if (userId) {
        const actor = await prisma.user.findUnique({
          where: { id: userId },
          select: { displayName: true, city: true, district: true },
        });
        if (actor) {
          actorName = actor.displayName || "暖心鄰居";
          actorCity = `${actor.city || ""}${actor.district || ""}`.trim();
        }
      }
      await prisma.petLobbyInteraction.create({
        data: {
          petId: dbPetId,
          actorUserId: userId,
          actorName,
          actorCity,
          action: interactionAction,
          message: interactionMsg.slice(0, 48),
        },
      });
    } catch {
      // 通知寫入失敗不影響主互動體驗
    }
  }

  if (action === "PAT" || action === "TREAT") {
    if (dbPetId) {
      const updated = await prisma.pet.update({
        where: { id: dbPetId },
        data:
          action === "PAT"
            ? { lobbyPatCount: { increment: 1 } }
            : { lobbyTreatCount: { increment: 1 } },
        select: { lobbyPatCount: true, lobbyTreatCount: true },
      });
      patCount = updated.lobbyPatCount;
      treatCount = updated.lobbyTreatCount;
      await recordNeighborInteraction(action);
    } else {
      if (action === "PAT") patCount += 1;
      if (action === "TREAT") treatCount += 1;
    }

    const reaction = generateLocalLobbyReaction(profile, action);
    return NextResponse.json({
      reply: reaction.reply,
      moodEmoji: reaction.moodEmoji,
      source: "local",
      lobbyPatCount: patCount,
      lobbyTreatCount: treatCount,
    });
  }

  if (!message) {
    return NextResponse.json({ error: "先輸入一句想對毛孩說的話吧！" }, { status: 400 });
  }

  const actorKey =
    userId ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "lobby-anon";

  const [result] = await Promise.all([
    generateLobbyPetReply({
      pet: profile,
      userMessage: message,
      actorKey,
    }),
    recordNeighborInteraction("CHAT", message),
  ]);

  return NextResponse.json({
    reply: result.reply,
    moodEmoji: result.moodEmoji,
    source: result.source,
    lobbyPatCount: patCount,
    lobbyTreatCount: treatCount,
  });
}
