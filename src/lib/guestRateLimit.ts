import { prisma } from "@/lib/prisma";

export type GuestActionKind = "care" | "diary" | "resource" | "memorial";

const HOURLY_LIMITS: Record<GuestActionKind, { max: number; label: string }> = {
  care: { max: 3, label: "互助／SOS 貼文" },
  diary: { max: 5, label: "每日一照日記" },
  resource: { max: 3, label: "情報分享" },
  memorial: { max: 2, label: "彩虹橋紀念館" },
};

/**
 * 檢查是否為 Lv.1 訪客通行證帳號，若為訪客則套用每小時發文頻率限制（防洗版）。
 */
export async function checkGuestRateLimit(
  userId: string,
  kind: GuestActionKind
): Promise<{ allowed: boolean; isGuest: boolean; error?: string }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { provider: true },
  });

  if (!user || user.provider !== "guest") {
    return { allowed: true, isGuest: false };
  }

  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const { max, label } = HOURLY_LIMITS[kind];

  let recentCount = 0;
  if (kind === "care") {
    recentCount = await prisma.petCareRequest.count({
      where: { authorId: userId, createdAt: { gte: oneHourAgo } },
    });
  } else if (kind === "diary") {
    recentCount = await prisma.petDiaryEntry.count({
      where: { authorId: userId, createdAt: { gte: oneHourAgo } },
    });
  } else if (kind === "resource") {
    recentCount = await prisma.petResource.count({
      where: { authorId: userId, createdAt: { gte: oneHourAgo } },
    });
  } else if (kind === "memorial") {
    recentCount = await prisma.petMemorial.count({
      where: { ownerId: userId, createdAt: { gte: oneHourAgo } },
    });
  }

  if (recentCount >= max) {
    return {
      allowed: false,
      isGuest: true,
      error: `🐾 訪客體驗模式每小時最多發布 ${max} 則${label}（防洗版保護）。升級綁定 Google／LINE 正式帳號即可解除限制！`,
    };
  }

  return { allowed: true, isGuest: true };
}
