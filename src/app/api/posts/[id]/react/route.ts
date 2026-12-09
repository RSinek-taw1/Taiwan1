import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    const body = await request.json().catch(() => ({}));
    const type = body.type === "BOOKMARK" ? "BOOKMARK" : "LIKE";
    const guestId = typeof body.guestId === "string" ? body.guestId.trim().slice(0, 64) : "";

    const actorKey = currentUser
      ? `user:${currentUser.id}`
      : guestId
      ? `guest:${guestId}`
      : "";

    if (!actorKey) {
      return NextResponse.json({ error: "缺少操作識別碼" }, { status: 400 });
    }

    const post = await prisma.squadPost.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!post) {
      return NextResponse.json({ error: "找不到揪團" }, { status: 404 });
    }

    const existing = await prisma.postReaction.findUnique({
      where: {
        postId_actorKey_type: {
          postId: id,
          actorKey,
          type,
        },
      },
    });

    let active = false;
    if (existing) {
      await prisma.postReaction.delete({ where: { id: existing.id } });
      active = false;
    } else {
      await prisma.postReaction.create({
        data: {
          postId: id,
          userId: currentUser?.id ?? null,
          actorKey,
          type,
        },
      });
      active = true;
    }

    const [likeCount, bookmarkCount] = await Promise.all([
      prisma.postReaction.count({ where: { postId: id, type: "LIKE" } }),
      prisma.postReaction.count({ where: { postId: id, type: "BOOKMARK" } }),
    ]);

    return NextResponse.json({
      type,
      active,
      likeCount,
      bookmarkCount,
    });
  } catch (error) {
    console.error("POST /api/posts/[id]/react error:", error);
    return NextResponse.json({ error: "操作失敗" }, { status: 500 });
  }
}
