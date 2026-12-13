import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { getPublicUserName, getSquadLifecycle } from "@/lib/constants";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入才能 +1 報名" }, { status: 401 });
    }

    const post = await prisma.squadPost.findUnique({
      where: { id },
      include: {
        members: { where: { status: "APPROVED" } },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "找不到這篇揪團" }, { status: 404 });
    }

    if (post.authorId === currentUser.id) {
      return NextResponse.json({ error: "你是主揪，已經在隊伍中囉！" }, { status: 400 });
    }

    const existing = await prisma.squadMember.findUnique({
      where: {
        postId_userId: {
          postId: id,
          userId: currentUser.id,
        },
      },
    });

    const body = await request.json().catch(() => ({}));
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 60) : "";

    // If already joined -> leave squad
    if (existing && existing.status === "APPROVED") {
      await prisma.squadMember.delete({
        where: { id: existing.id },
      });

      if (post.status === "FULL") {
        await prisma.squadPost.update({
          where: { id },
          data: { status: "OPEN" },
        });
      }

      return NextResponse.json({ joined: false, message: "已退出此次揪團" });
    }

    // Joining
    const blockedByHost = await prisma.block.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: post.authorId,
          blockedId: currentUser.id,
        },
      },
    });
    if (blockedByHost) {
      return NextResponse.json({ error: "無法加入此主揪的揪團" }, { status: 403 });
    }

    const lifecycle = getSquadLifecycle(post);
    if (lifecycle.isActivityEnded) {
      return NextResponse.json({ error: "此活動已經結束，無法再報名 +1" }, { status: 400 });
    }
    if (lifecycle.isRecruitExpired) {
      return NextResponse.json({ error: "此揪團已過徵求期，無法再報名 +1" }, { status: 400 });
    }
    if (post.status === "CLOSED") {
      return NextResponse.json({ error: "此揪團已結束招募" }, { status: 400 });
    }

    if (post.members.length >= post.maxMembers) {
      return NextResponse.json({ error: "此揪團人數已滿" }, { status: 400 });
    }

    await prisma.squadMember.upsert({
      where: {
        postId_userId: {
          postId: id,
          userId: currentUser.id,
        },
      },
      update: { status: "APPROVED", note },
      create: {
        postId: id,
        userId: currentUser.id,
        status: "APPROVED",
        note,
      },
    });

    const newCount = post.members.length + 1;
    if (newCount >= post.maxMembers) {
      await prisma.squadPost.update({
        where: { id },
        data: { status: "FULL" },
      });
    }

    const publicName = getPublicUserName(currentUser);
    await prisma.squadMessage.create({
      data: {
        postId: id,
        senderId: currentUser.id,
        content: note ? `哈囉大家！我 +1 加入了（${note}）` : `哈囉大家！${publicName} +1 加入組隊囉 👋`,
      },
    });

    return NextResponse.json({ joined: true, message: "+1 成功！已解鎖團內專屬聊天室" });
  } catch (error) {
    console.error("POST /api/posts/[id]/join error:", error);
    return NextResponse.json({ error: "操作失敗" }, { status: 500 });
  }
}
