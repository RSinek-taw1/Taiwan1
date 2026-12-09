import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { TAIWAN_CITIES } from "@/lib/constants";

const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1, "暱稱不能空白").max(24, "暱稱最多 24 字"),
  isAnonymous: z.boolean(),
  bio: z.string().trim().max(240, "自我介紹最多 240 字").optional().default(""),
  city: z.string().refine((v) => (TAIWAN_CITIES as readonly string[]).includes(v), "請選擇有效縣市").optional(),
  interests: z.string().trim().max(120).optional().default(""),
});

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ user: null });
    }

    const [followersCount, followingCount, hostedCount, joinedCount] = await Promise.all([
      prisma.follow.count({ where: { followingId: currentUser.id } }),
      prisma.follow.count({ where: { followerId: currentUser.id } }),
      prisma.squadPost.count({ where: { authorId: currentUser.id } }),
      prisma.squadMember.count({ where: { userId: currentUser.id, status: "APPROVED" } }),
    ]);

    return NextResponse.json({
      user: {
        id: currentUser.id,
        provider: currentUser.provider,
        displayName: currentUser.displayName,
        isAnonymous: currentUser.isAnonymous,
        anonymousCode: currentUser.anonymousCode,
        image: currentUser.image,
        avatarColor: currentUser.avatarColor,
        bio: currentUser.bio,
        city: currentUser.city,
        interests: currentUser.interests,
        followersCount,
        followingCount,
        hostedCount,
        joinedCount,
      },
    });
  } catch (error) {
    console.error("GET /api/users/me error:", error);
    return NextResponse.json({ error: "載入個人資料失敗" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "欄位格式有誤" },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        displayName: parsed.data.displayName,
        isAnonymous: parsed.data.isAnonymous,
        bio: parsed.data.bio,
        city: parsed.data.city || currentUser.city,
        interests: parsed.data.interests,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("PATCH /api/users/me error:", error);
    return NextResponse.json({ error: "儲存失敗" }, { status: 500 });
  }
}
