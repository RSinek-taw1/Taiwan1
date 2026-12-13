import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { getPublicUserName, getSquadLifecycle } from "@/lib/constants";
import { checkProhibitedContent } from "@/lib/moderation";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const guestId = (searchParams.get("guestId") || request.headers.get("x-guest-id") || "").trim();
    const actorKey = currentUser
      ? `user:${currentUser.id}`
      : guestId
      ? `guest:${guestId}`
      : null;

    if (!currentUser) {
      const guestPost = await prisma.squadPost.findUnique({
        where: { id },
        select: {
          id: true,
          title: true,
          category: true,
          customCategory: true,
          isOnline: true,
          city: true,
          reactions: { select: { type: true, actorKey: true } },
        },
      });
      if (!guestPost) {
        return NextResponse.json({ error: "找不到這篇揪團" }, { status: 404 });
      }
      return NextResponse.json(
        {
          authenticated: false,
          locked: true,
          post: {
            id: guestPost.id,
            title: guestPost.title,
            category: guestPost.category,
            customCategory: guestPost.customCategory,
            isOnline: guestPost.isOnline,
            city: guestPost.city,
            likeCount: guestPost.reactions.filter((r) => r.type === "LIKE").length,
            bookmarkCount: guestPost.reactions.filter((r) => r.type === "BOOKMARK").length,
            isLiked: actorKey
              ? guestPost.reactions.some((r) => r.type === "LIKE" && r.actorKey === actorKey)
              : false,
            isBookmarked: actorKey
              ? guestPost.reactions.some((r) => r.type === "BOOKMARK" && r.actorKey === actorKey)
              : false,
          },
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
        reactions: {
          select: { type: true, actorKey: true },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "找不到這篇揪團" }, { status: 404 });
    }
    if (post.status === "HIDDEN" && post.authorId !== currentUser.id) {
      return NextResponse.json(
        { error: "此揪團因收到多位會員檢舉已暫時下架審查" },
        { status: 404 }
      );
    }

    const isHost = post.authorId === currentUser.id;
    const isJoined = post.members.some((m) => m.userId === currentUser.id);
    const authorIsAnon = post.authorAnonymous || post.author.isAnonymous;
    const lifecycle = getSquadLifecycle(post);

    return NextResponse.json({
      authenticated: true,
      locked: false,
      post: {
        id: post.id,
        title: post.title,
        category: post.category,
        customCategory: post.customCategory,
        isOnline: post.isOnline,
        city: post.city,
        district: post.district,
        locationDetail: post.locationDetail,
        googleMapsUrl: post.googleMapsUrl,
        latitude: post.latitude,
        longitude: post.longitude,
        recruitEndTime: post.recruitEndTime ? post.recruitEndTime.toISOString() : null,
        startTime: post.startTime.toISOString(),
        durationMinutes: post.durationMinutes,
        timeFlexibility: post.timeFlexibility,
        costType: post.costType,
        vibeTags: post.vibeTags,
        description: post.description,
        maxMembers: post.maxMembers,
        memberCount: post.members.length,
        status: post.status,
        isActivityEnded: lifecycle.isActivityEnded,
        isRecruitExpired: lifecycle.isRecruitExpired,
        isChatReadOnly: lifecycle.isChatReadOnly,
        chatExpireAt: lifecycle.chatExpireAt,
        isHost,
        isJoined,
        likeCount: post.reactions.filter((r) => r.type === "LIKE").length,
        bookmarkCount: post.reactions.filter((r) => r.type === "BOOKMARK").length,
        isLiked: actorKey
          ? post.reactions.some((r) => r.type === "LIKE" && r.actorKey === actorKey)
          : false,
        isBookmarked: actorKey
          ? post.reactions.some((r) => r.type === "BOOKMARK" && r.actorKey === actorKey)
          : false,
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
    if (post.status === "HIDDEN" && post.authorId !== currentUser.id) {
      return NextResponse.json(
        { error: "此揪團因收到多位會員檢舉已暫時下架審查" },
        { status: 404 }
      );
    }
    if (post.authorId !== currentUser.id) {
      return NextResponse.json({ error: "只有主揪可以修改此揪團" }, { status: 403 });
    }

    const body = await request.json();

    // Quick status toggle
    if (body.status && ["OPEN", "CLOSED"].includes(body.status) && Object.keys(body).length === 1) {
      const updated = await prisma.squadPost.update({
        where: { id },
        data: { status: body.status },
      });
      return NextResponse.json({ post: updated });
    }

    // Full host edit
    const currentMemberCount = await prisma.squadMember.count({
      where: { postId: id, status: "APPROVED" },
    });

    const title = typeof body.title === "string" ? body.title.trim() : post.title;
    const locationDetail =
      typeof body.locationDetail === "string" ? body.locationDetail.trim() : post.locationDetail;
    const googleMapsUrl =
      typeof body.googleMapsUrl === "string" ? body.googleMapsUrl.trim() : post.googleMapsUrl;
    const description =
      typeof body.description === "string" ? body.description.trim() : post.description;
    const costType =
      typeof body.costType === "string" ? body.costType.trim().slice(0, 20) : post.costType;
    const vibeTags =
      typeof body.vibeTags === "string" ? body.vibeTags.trim().slice(0, 160) : post.vibeTags;
    const maxMembers =
      typeof body.maxMembers === "number" ? Math.round(body.maxMembers) : post.maxMembers;
    const durationMinutes =
      typeof body.durationMinutes === "number"
        ? Math.round(body.durationMinutes)
        : post.durationMinutes;
    const startTime =
      typeof body.startTime === "string" && !Number.isNaN(Date.parse(body.startTime))
        ? new Date(body.startTime)
        : post.startTime;
    const recruitEndTime =
      body.recruitEndTime === null || body.recruitEndTime === ""
        ? null
        : typeof body.recruitEndTime === "string" && !Number.isNaN(Date.parse(body.recruitEndTime))
        ? new Date(body.recruitEndTime)
        : post.recruitEndTime;

    if (title.length < 3 || title.length > 60) {
      return NextResponse.json({ error: "標題需介於 3 到 60 字" }, { status: 400 });
    }
    const mod = checkProhibitedContent(title, description, locationDetail);
    if (mod.blocked) {
      return NextResponse.json({ error: mod.reason }, { status: 400 });
    }
    if (locationDetail.length < 2 || locationDetail.length > 120) {
      return NextResponse.json({ error: "請填寫有效的集合地點或線上方式" }, { status: 400 });
    }
    if (description.length < 5 || description.length > 1000) {
      return NextResponse.json({ error: "活動說明需介於 5 到 1000 字" }, { status: 400 });
    }
    if (maxMembers < currentMemberCount || maxMembers > 50) {
      return NextResponse.json(
        { error: `人數上限不能低於目前已加入人數（${currentMemberCount} 人）` },
        { status: 400 }
      );
    }
    if (recruitEndTime && recruitEndTime.getTime() > startTime.getTime()) {
      return NextResponse.json({ error: "徵求期截止時間不能晚於活動開始時間" }, { status: 400 });
    }

    const nextStatus =
      post.status === "CLOSED"
        ? "CLOSED"
        : currentMemberCount >= maxMembers
        ? "FULL"
        : "OPEN";

    const updated = await prisma.squadPost.update({
      where: { id },
      data: {
        title,
        locationDetail,
        googleMapsUrl: post.isOnline ? "" : googleMapsUrl,
        description,
        costType,
        vibeTags,
        maxMembers,
        durationMinutes: Math.max(15, Math.min(43200, durationMinutes)),
        startTime,
        recruitEndTime,
        status: nextStatus,
      },
    });
    return NextResponse.json({ post: updated });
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
    if (post.status === "HIDDEN" && post.authorId !== currentUser.id) {
      return NextResponse.json(
        { error: "此揪團因收到多位會員檢舉已暫時下架審查" },
        { status: 404 }
      );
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
