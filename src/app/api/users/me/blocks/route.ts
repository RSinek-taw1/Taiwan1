import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { getPublicUserName } from "@/lib/constants";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    const rows = await prisma.block.findMany({
      where: { blockerId: currentUser.id },
      include: {
        blocked: {
          select: {
            id: true,
            displayName: true,
            isAnonymous: true,
            anonymousCode: true,
            image: true,
            avatarColor: true,
            city: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      users: rows.map((r) => ({
        id: r.blocked.id,
        displayName: getPublicUserName(r.blocked),
        isAnonymous: r.blocked.isAnonymous,
        image: r.blocked.isAnonymous ? null : r.blocked.image,
        avatarColor: r.blocked.avatarColor,
        city: r.blocked.city,
      })),
    });
  } catch (error) {
    console.error("GET /api/users/me/blocks error:", error);
    return NextResponse.json({ error: "載入封鎖名單失敗" }, { status: 500 });
  }
}
