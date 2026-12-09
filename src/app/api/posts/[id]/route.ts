import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { getPublicUserName } from "@/lib/constants";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      const guestPost = await prisma.squadPost.findUnique({
        where: { id },
        select: {
          id: true,
          title: true,
          category: true,
          isOnline: true,
          city: true,
        },
      });
      if (!guestPost) {
        return NextResponse.json({ error: "找不到這篇揪團" }, { status: 404 });
      }
      return NextResponse.json(
        {
          authenticated: false,
          locked: true,
          post: guestPost,
          message: "請先透過 Google 或 LINE 登入，即可解鎖發文者、時間、地點與完整內容並 +1 組隊",
        },
        { status: 401 }
      );
    }

    const post = await prisma.squadPost.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            isAnonymous: true,
            anonymousCode: true,
            image: true,
            avatarColor: true,
            bio: true,
            city: true,
          },
        },
        members: {
          where: { status: "APPROVED" },
          include: {
            user: {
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
        },
        comments: {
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
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "找不到這篇揪團" }, { status: 404 });
    }

    const isHost = post.authorId === currentUser.id;
    const isJoined = post.members.some((m) => m.userId === currentUser.id);
    const authorIsAnon = post.authorAnonymous || post.author.isAnonymous;

    return NextResponse.json({
      authenticated: true,
      locked: false,
      post: {
        id: post.id,
        title: post.title,
        category: post.category,
        isOnline: post.isOnline,
        city: post.city,
        district: post.district,
        locationDetail: post.locationDetail,
        startTime: post.startTime.toISOString(),
        timeFlexibility: post.timeFlexibility,
        description: post.description,
        maxMembers: post.maxMembers,
        memberCount: post.members.length,
        status: post.status,
        isHost,
        isJoined,
        createdAt: post.createdAt.toISOString(),
        author: {
          id: authorIsAnon ? null : post.author.id,
          displayName: getPublicUserName(post.author, post.authorAnonymous),
          isAnonymous: authorIsAnon,
          image: authorIsAnon ? null : post.author.image,
          avatarColor: post.author.avatarColor,
          bio: authorIsAnon ? "" : post.author.bio,
        },
        members: post.members.map((m) => {
          const isPostHost = m.userId === post.authorId;
          const mAnon = isPostHost ? authorIsAnon : m.user.isAnonymous;
          return {
            id: m.id,
            userId: mAnon ? null : m.user.id,
            isSelf: m.userId === currentUser.id,
            isHost: isPostHost,
            displayName: getPublicUserName(m.user, isPostHost && post.authorAnonymous),
            isAnonymous: mAnon,
            image: mAnon ? null : m.user.image,
            avatarColor: m.user.avatarColor,
            note: m.note,
            joinedAt: m.createdAt.toISOString(),
          };
        }),
        comments: post.comments.map((c) => {
          const isPostHost = c.authorId === post.authorId;
          const cAnon = isPostHost ? authorIsAnon : c.author.isAnonymous;
          return {
            id: c.id,
            content: c.content,
            createdAt: c.createdAt.toISOString(),
            isHost: isPostHost,
            author: {
              id: cAnon ? null : c.author.id,
              displayName: getPublicUserName(c.author, isPostHost && post.authorAnonymous),
              isAnonymous: cAnon,
              image: cAnon ? null : c.author.image,
              avatarColor: c.author.avatarColor,
            },
          };
        }),
      },
    });
  } catch (error) {
    console.error("GET /api/posts/[id] error:", error);
    return NextResponse.json({ error: "載入揪團失敗" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    const post = await prisma.squadPost.findUnique({ where: { id } });
    if (!post) {
      return NextResponse.json({ error: "找不到這篇揪團" }, { status: 404 });
    }
    if (post.authorId !== currentUser.id) {
      return NextResponse.json({ error: "只有主揪可以修改此揪團" }, { status: 403 });
    }

    const body = await request.json();
    const status = body.status;
    if (status && ["OPEN", "CLOSED"].includes(status)) {
      const updated = await prisma.squadPost.update({
        where: { id },
        data: { status },
      });
      return NextResponse.json({ post: updated });
    }

    return NextResponse.json({ error: "無效的更新內容" }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/posts/[id] error:", error);
    return NextResponse.json({ error: "更新失敗" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    const post = await prisma.squadPost.findUnique({ where: { id } });
    if (!post) {
      return NextResponse.json({ error: "找不到這篇揪團" }, { status: 404 });
    }
    if (post.authorId !== currentUser.id) {
      return NextResponse.json({ error: "只有主揪可以刪除此揪團" }, { status: 403 });
    }

    await prisma.squadPost.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/posts/[id] error:", error);
    return NextResponse.json({ error: "刪除失敗" }, { status: 500 });
  }
}
