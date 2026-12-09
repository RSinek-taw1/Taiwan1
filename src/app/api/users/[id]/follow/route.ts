import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    if (id === currentUser.id) {
      return NextResponse.json({ error: "不能追蹤自己喔" }, { status: 400 });
    }

    const existing = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUser.id,
          followingId: id,
        },
      },
    });

    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      return NextResponse.json({ following: false });
    }

    await prisma.follow.create({
      data: {
        followerId: currentUser.id,
        followingId: id,
      },
    });

    return NextResponse.json({ following: true });
  } catch (error) {
    console.error("POST /api/users/[id]/follow error:", error);
    return NextResponse.json({ error: "追蹤操作失敗" }, { status: 500 });
  }
}
