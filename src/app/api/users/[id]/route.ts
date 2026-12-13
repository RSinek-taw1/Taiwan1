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
      return NextResponse.json({ error: "請先登入才能瀏覽夥伴個人專頁" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        posts: {
          where: { authorAnonymous: false },
          orderBy: { createdAt: "desc" },
          take: 20,
          include: {
            members: { where: { status: "APPROVED" }, select: { userId: true } },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "找不到這位夥伴" }, { status: 404 });
    }

    const [followersCount, followingCount, followRecord, blockRecord] = await Promise.all([
      prisma.follow.count({ where: { followingId: user.id } }),
      prisma.follow.count({ where: { followerId: user.id } }),
      prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUser.id,
            followingId: user.id,
          },
        },
      }),
      prisma.block.findUnique({
        where: {
          blockerId_blockedId: {
            blockerId: currentUser.id,
            blockedId: user.id,
          },
        },
      }),
    ]);

    const isSelf = currentUser.id === user.id;

    return NextResponse.json({
      profile: {
        id: user.id,
        isSelf,
        displayName: getPublicUserName(user),
        isAnonymous: user.isAnonymous,
        image: user.isAnonymous ? null : user.image,
        avatarColor: user.avatarColor,
        bio: user.bio,
        city: user.city,
        interests: user.interests,
        followersCount,
        followingCount,
        isFollowing: Boolean(followRecord),
        isBlocked: Boolean(blockRecord),
        posts: user.posts.map((p) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          customCategory: p.customCategory,
          city: p.city,
          isOnline: p.isOnline,
          startTime: p.startTime.toISOString(),
          maxMembers: p.maxMembers,
          memberCount: p.members.length,
          status: p.status,
        })),
      },
    });
  } catch (error) {
    console.error("GET /api/users/[id] error:", error);
    return NextResponse.json({ error: "載入專頁失敗" }, { status: 500 });
  }
}
