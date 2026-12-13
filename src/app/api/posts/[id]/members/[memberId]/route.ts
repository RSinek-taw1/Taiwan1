import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string; memberId: string }> }
) {
  try {
    const { id, memberId } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    const post = await prisma.squadPost.findUnique({
      where: { id },
      select: { id: true, authorId: true, status: true },
    });
    if (!post) {
      return NextResponse.json({ error: "找不到揪團" }, { status: 404 });
    }
    if (post.authorId !== currentUser.id) {
      return NextResponse.json({ error: "只有主揪可以移除成員" }, { status: 403 });
    }

    const member = await prisma.squadMember.findUnique({
      where: { id: memberId },
    });
    if (!member || member.postId !== id) {
      return NextResponse.json({ error: "找不到該成員" }, { status: 404 });
    }
    if (member.userId === post.authorId) {
      return NextResponse.json({ error: "主揪不能移除自己" }, { status: 400 });
    }

    await prisma.squadMember.delete({ where: { id: memberId } });

    if (post.status === "FULL") {
      await prisma.squadPost.update({
        where: { id },
        data: { status: "OPEN" },
      });
    }

    return NextResponse.json({ ok: true, message: "已將該成員移出隊伍" });
  } catch (error) {
    console.error("DELETE /api/posts/[id]/members/[memberId] error:", error);
    return NextResponse.json({ error: "移除成員失敗" }, { status: 500 });
  }
}
