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
      return NextResponse.json({ error: "不能封鎖自己喔" }, { status: 400 });
    }

    const existing = await prisma.block.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: currentUser.id,
          blockedId: id,
        },
      },
    });

    if (existing) {
      await prisma.block.delete({ where: { id: existing.id } });
      return NextResponse.json({ blocked: false, message: "已解除封鎖" });
    }

    await prisma.block.create({
      data: {
        blockerId: currentUser.id,
        blockedId: id,
      },
    });

    // Clean up any follow relationships between the two users
    await prisma.follow.deleteMany({
      where: {
        OR: [
          { followerId: currentUser.id, followingId: id },
          { followerId: id, followingId: currentUser.id },
        ],
      },
    });

    return NextResponse.json({
      blocked: true,
      message: "已封鎖此用戶，將不再顯示對方貼文且對方無法加入你的團",
    });
  } catch (error) {
    console.error("POST /api/users/[id]/block error:", error);
    return NextResponse.json({ error: "封鎖操作失敗" }, { status: 500 });
  }
}
