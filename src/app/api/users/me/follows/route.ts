import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { getPublicUserName } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") === "followers" ? "followers" : "following";

    const myFollowingRows = await prisma.follow.findMany({
      where: { followerId: currentUser.id },
      select: { followingId: true },
    });
    const myFollowingSet = new Set(myFollowingRows.map((r) => r.followingId));

    if (type === "following") {
      const rows = await prisma.follow.findMany({
        where: { followerId: currentUser.id },
        include: {
          following: {
            select: {
              id: true,
              displayName: true,
              isAnonymous: true,
              anonymousCode: true,
              image: true,
              avatarColor: true,
              city: true,
              bio: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({
        users: rows.map((r) => ({
          id: r.following.id,
          displayName: getPublicUserName(r.following),
          isAnonymous: r.following.isAnonymous,
          image: r.following.isAnonymous ? null : r.following.image,
          avatarColor: r.following.avatarColor,
          city: r.following.city,
          bio: r.following.bio,
          isFollowing: true,
        })),
      });
    }

    const rows = await prisma.follow.findMany({
      where: { followingId: currentUser.id },
      include: {
        follower: {
          select: {
            id: true,
            displayName: true,
            isAnonymous: true,
            anonymousCode: true,
            image: true,
            avatarColor: true,
            city: true,
            bio: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      users: rows.map((r) => ({
        id: r.follower.id,
        displayName: getPublicUserName(r.follower),
        isAnonymous: r.follower.isAnonymous,
        image: r.follower.isAnonymous ? null : r.follower.image,
        avatarColor: r.follower.avatarColor,
        city: r.follower.city,
        bio: r.follower.bio,
        isFollowing: myFollowingSet.has(r.follower.id),
      })),
    });
  } catch (error) {
    console.error("GET /api/users/me/follows error:", error);
    return NextResponse.json({ error: "載入名單失敗" }, { status: 500 });
  }
}
