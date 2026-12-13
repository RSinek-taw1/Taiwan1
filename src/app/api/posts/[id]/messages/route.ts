import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { checkCooldown } from "@/lib/rateLimit";
import { checkProhibitedContent } from "@/lib/moderation";
import { getPublicUserName, getSquadLifecycle } from "@/lib/constants";

async function checkMembership(postId: string, userId: string) {
  const post = await prisma.squadPost.findUnique({
    where: { id: postId },
    select: {
      id: true,
      authorId: true,
      authorAnonymous: true,
      status: true,
      startTime: true,
      durationMinutes: true,
      recruitEndTime: true,
    },
  });
  if (!post) return { post: null, allowed: false };
  if (post.authorId === userId) return { post, allowed: true };

  const member = await prisma.squadMember.findUnique({
    where: {
      postId_userId: { postId, userId },
    },
  });
  return { post, allowed: member?.status === "APPROVED" };
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    const limit = checkCooldown(`msg:${currentUser.id}`, 1_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "發送訊息太快囉，請稍候一下" }, { status: 429 });
    }

    const { post, allowed } = await checkMembership(id, currentUser.id);
    if (!post) {
      return NextResponse.json({ error: "找不到揪團" }, { status: 404 });
    }
    if (!allowed) {
      return NextResponse.json({ error: "請先按 +1 加入隊伍，才能進入團內聊天室" }, { status: 403 });
    }

    const messages = await prisma.squadMessage.findMany({
      where: { postId: id },
      include: {
        sender: {
          select: {
            id: true,
            displayName: true,
            isAnonymous: true,
            anonymousCode: true,
            image: true,
            avatarColor: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    return NextResponse.json({
      messages: messages.map((m) => {
        const isHost = m.senderId === post.authorId;
        const isAnon = (isHost && post.authorAnonymous) || m.sender.isAnonymous;
        return {
          id: m.id,
          content: m.content,
          createdAt: m.createdAt.toISOString(),
          isSelf: m.senderId === currentUser.id,
          isHost,
          sender: {
            id: isAnon ? null : m.sender.id,
            displayName: getPublicUserName(m.sender, isHost && post.authorAnonymous),
            isAnonymous: isAnon,
            image: isAnon ? null : m.sender.image,
            avatarColor: m.sender.avatarColor,
          },
        };
      }),
    });
  } catch (error) {
    console.error("GET /api/posts/[id]/messages error:", error);
    return NextResponse.json({ error: "無法載入聊天訊息" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    const limit = checkCooldown(`msg:${currentUser.id}`, 1_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "發送訊息太快囉，請稍候一下" }, { status: 429 });
    }

    const { post, allowed } = await checkMembership(id, currentUser.id);
    if (!post) {
      return NextResponse.json({ error: "找不到揪團" }, { status: 404 });
    }
    if (!allowed) {
      return NextResponse.json({ error: "只有同團成員可以在這裡聊天" }, { status: 403 });
    }

    const lifecycle = getSquadLifecycle(post);
    if (lifecycle.isChatReadOnly) {
      return NextResponse.json(
        { error: "活動結束已超過 7 天，聊天室已轉為唯讀紀錄，歡迎到夥伴專頁互相追蹤！" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!content || content.length > 500) {
      return NextResponse.json({ error: "訊息長度需介於 1 到 500 字" }, { status: 400 });
    }

    const mod = checkProhibitedContent(content);
    if (mod.blocked) {
      return NextResponse.json({ error: mod.reason }, { status: 400 });
    }

    const msg = await prisma.squadMessage.create({
      data: {
        postId: id,
        senderId: currentUser.id,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            displayName: true,
            isAnonymous: true,
            anonymousCode: true,
            image: true,
            avatarColor: true,
          },
        },
      },
    });

    const isHost = msg.senderId === post.authorId;
    const isAnon = (isHost && post.authorAnonymous) || msg.sender.isAnonymous;

    return NextResponse.json(
      {
        message: {
          id: msg.id,
          content: msg.content,
          createdAt: msg.createdAt.toISOString(),
          isSelf: true,
          isHost,
          sender: {
            id: isAnon ? null : msg.sender.id,
            displayName: getPublicUserName(msg.sender, isHost && post.authorAnonymous),
            isAnonymous: isAnon,
            image: isAnon ? null : msg.sender.image,
            avatarColor: msg.sender.avatarColor,
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/posts/[id]/messages error:", error);
    return NextResponse.json({ error: "發送失敗" }, { status: 500 });
  }
}
