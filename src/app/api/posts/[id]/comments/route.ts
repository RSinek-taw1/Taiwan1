import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { checkCooldown } from "@/lib/rateLimit";
import { checkProhibitedContent } from "@/lib/moderation";
import { getPublicUserName } from "@/lib/constants";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入才能留言" }, { status: 401 });
    }

    const limit = checkCooldown(`comment:${currentUser.id}`, 5_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `留言太快囉，請 ${limit.retryAfterSec} 秒後再試` },
        { status: 429 }
      );
    }

    const post = await prisma.squadPost.findUnique({
      where: { id },
      select: { id: true, authorId: true, authorAnonymous: true },
    });
    if (!post) {
      return NextResponse.json({ error: "找不到揪團" }, { status: 404 });
    }

    const body = await request.json();
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!content || content.length > 300) {
      return NextResponse.json({ error: "留言長度需介於 1 到 300 字" }, { status: 400 });
    }

    const mod = checkProhibitedContent(content);
    if (mod.blocked) {
      return NextResponse.json({ error: mod.reason }, { status: 400 });
    }

    const comment = await prisma.publicComment.create({
      data: {
        postId: id,
        authorId: currentUser.id,
        content,
      },
      include: {
        author: {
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

    const isHost = comment.authorId === post.authorId;
    const isAnon = (isHost && post.authorAnonymous) || comment.author.isAnonymous;

    return NextResponse.json(
      {
        comment: {
          id: comment.id,
          content: comment.content,
          createdAt: comment.createdAt.toISOString(),
          isHost,
          author: {
            id: isAnon ? null : comment.author.id,
            displayName: getPublicUserName(comment.author, isHost && post.authorAnonymous),
            isAnonymous: isAnon,
            image: isAnon ? null : comment.author.image,
            avatarColor: comment.author.avatarColor,
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/posts/[id]/comments error:", error);
    return NextResponse.json({ error: "留言失敗" }, { status: 500 });
  }
}
