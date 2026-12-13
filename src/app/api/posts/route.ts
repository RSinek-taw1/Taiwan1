import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { checkCooldown } from "@/lib/rateLimit";
import { checkProhibitedContent } from "@/lib/moderation";
import {
  CITY_COORDINATES,
  getPublicUserName,
  getSquadLifecycle,
  haversineDistanceKm,
  isSensitiveCategory,
  SQUAD_CATEGORIES,
  TAIWAN_CITIES,
  TERMS_VERSION,
} from "@/lib/constants";

const createPostSchema = z.object({
  title: z.string().trim().min(3, "標題至少 3 個字").max(60, "標題最多 60 個字"),
  category: z.string().refine((v) => SQUAD_CATEGORIES.some((c) => c.id === v), "請選擇有效分類"),
  customCategory: z.string().trim().max(16, "自訂類別最多 16 個字").optional().default(""),
  isOnline: z.boolean().default(false),
  city: z.string().refine((v) => (TAIWAN_CITIES as readonly string[]).includes(v), "請選擇有效縣市或線上"),
  district: z.string().trim().max(30).optional().default(""),
  locationDetail: z.string().trim().min(2, "請填寫集合地點或線上方式").max(120),
  googleMapsUrl: z.string().trim().max(500).optional().default(""),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  recruitEndTime: z
    .string()
    .optional()
    .nullable()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), "徵求截止時間格式有誤"),
  startTime: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "請選擇有效活動開始時間"),
  durationMinutes: z.number().int().min(15).max(43200).default(120),
  timeFlexibility: z.string().trim().max(40).optional().default("準時集合"),
  costType: z.string().trim().max(20).optional().default("AA 制"),
  vibeTags: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().min(5, "請輸入至少 5 字的活動說明").max(1000),
  maxMembers: z.number().int().min(2).max(50).default(4),
  authorAnonymous: z.boolean().default(false),
  isPoliticalOrReligious: z.boolean().default(false),
  agreedDisclaimer: z.literal(true, {
    errorMap: () => ({ message: "發起揪團前必須先勾選同意免責聲明與法律責任自負條款" }),
  }),
});

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode") || "all"; // all | offline | online
    const city = searchParams.get("city") || "";
    const category = searchParams.get("category") || "";
    const q = (searchParams.get("q") || "").trim();
    const timeFilter = searchParams.get("time") || "all";
    const duration = searchParams.get("duration") || "all"; // all | short | medium | long
    const sort = searchParams.get("sort") || "latest"; // latest | soonest | duration_asc | duration_desc | nearest | quick_join
    const mine = searchParams.get("mine") || "";
    const hideSensitive = searchParams.get("hideSensitive") === "true";
    const guestId = (searchParams.get("guestId") || request.headers.get("x-guest-id") || "").trim();
    const latParam = searchParams.get("lat");
    const lngParam = searchParams.get("lng");
    const userLat = latParam !== null && latParam !== "" ? Number(latParam) : null;
    const userLng = lngParam !== null && lngParam !== "" ? Number(lngParam) : null;
    const hasGps =
      userLat !== null && userLng !== null && !Number.isNaN(userLat) && !Number.isNaN(userLng);

    const actorKey = currentUser
      ? `user:${currentUser.id}`
      : guestId
      ? `guest:${guestId}`
      : null;

    // Compute city counts ONLY for active (non-expired, non-ended, non-closed, non-hidden) squads
    const nowMs = Date.now();
    const allForCounts = await prisma.squadPost.findMany({
      where: { status: { notIn: ["CLOSED", "HIDDEN"] } },
      select: {
        city: true,
        status: true,
        startTime: true,
        durationMinutes: true,
        recruitEndTime: true,
        category: true,
        isPoliticalOrReligious: true,
      },
    });
    const cityCounts: Record<string, number> = {};
    for (const p of allForCounts) {
      if (hideSensitive && isSensitiveCategory(p.category, p.isPoliticalOrReligious)) continue;
      const lc = getSquadLifecycle(p, nowMs);
      if (!lc.isActivityEnded && !lc.isRecruitExpired) {
        cityCounts[p.city] = (cityCounts[p.city] || 0) + 1;
      }
    }

    const where: Record<string, unknown> = {
      status: { not: "HIDDEN" },
    };

    if (mode === "online") {
      where.isOnline = true;
    } else if (mode === "offline") {
      where.isOnline = false;
    }

    if (city && city !== "all") {
      if (city === "線上") {
        where.isOnline = true;
      } else {
        where.city = city;
      }
    }

    if (category && category !== "all") {
      where.category = category;
    }

    if (q) {
      if (currentUser) {
        where.OR = [
          { title: { contains: q } },
          { description: { contains: q } },
          { locationDetail: { contains: q } },
          { district: { contains: q } },
        ];
      } else {
        where.title = { contains: q };
      }
    }

    if (duration === "short") {
      where.durationMinutes = { lte: 60 };
    } else if (duration === "medium") {
      where.durationMinutes = { gt: 60, lte: 180 };
    } else if (duration === "long") {
      where.durationMinutes = { gt: 180, lte: 360 };
    } else if (duration === "one_day") {
      where.durationMinutes = { gt: 360, lte: 1440 };
    } else if (duration === "multi_day") {
      where.durationMinutes = { gt: 1440 };
    }

    if (mine === "bookmarked" && actorKey) {
      where.reactions = {
        some: {
          actorKey,
          type: "BOOKMARK",
        },
      };
    } else if (currentUser && mine === "following") {
      const follows = await prisma.follow.findMany({
        where: { followerId: currentUser.id },
        select: { followingId: true },
      });
      const followingIds = follows.map((f) => f.followingId);
      where.authorId = { in: followingIds };
      where.authorAnonymous = false;
    } else if (currentUser && mine === "hosted") {
      where.authorId = currentUser.id;
    } else if (currentUser && mine === "joined") {
      where.members = {
        some: {
          userId: currentUser.id,
          status: "APPROVED",
        },
      };
    } else if (currentUser && timeFilter !== "all") {
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000);
      const endOfTomorrow = new Date(startOfToday.getTime() + 2 * 24 * 60 * 60 * 1000);

      if (timeFilter === "today") {
        where.startTime = { gte: now, lt: endOfToday };
      } else if (timeFilter === "tomorrow") {
        where.startTime = { gte: endOfToday, lt: endOfTomorrow };
      } else if (timeFilter === "week") {
        const endOfWeek = new Date(startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000);
        where.startTime = { gte: now, lt: endOfWeek };
      }
    }

    const rawPosts = await prisma.squadPost.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            isAnonymous: true,
            anonymousCode: true,
            image: true,
            avatarColor: true,
            city: true,
          },
        },
        members: {
          where: { status: "APPROVED" },
          select: { userId: true },
        },
        reactions: {
          select: { type: true, actorKey: true },
        },
        _count: {
          select: { comments: true, messages: true },
        },
      },
      orderBy: [{ createdAt: "desc" }],
      take: 60,
    });

    // Hide posts by users the current user blocked (or who blocked them)
    let blockedUserIds = new Set<string>();
    if (currentUser) {
      const blocks = await prisma.block.findMany({
        where: {
          OR: [{ blockerId: currentUser.id }, { blockedId: currentUser.id }],
        },
        select: { blockerId: true, blockedId: true },
      });
      blockedUserIds = new Set(
        blocks.map((b) => (b.blockerId === currentUser.id ? b.blockedId : b.blockerId))
      );
    }

    // Filter out expired/ended/closed squads on the public explore feed + optional hide politics/religion + blocked users
    const filteredPosts = rawPosts.filter((p) => {
      if (blockedUserIds.has(p.authorId)) return false;
      if (hideSensitive && !mine && isSensitiveCategory(p.category, p.isPoliticalOrReligious)) {
        return false;
      }
      if (!mine) {
        const lc = getSquadLifecycle(p, nowMs);
        return p.status !== "CLOSED" && p.status !== "HIDDEN" && !lc.isActivityEnded && !lc.isRecruitExpired;
      }
      return p.status !== "HIDDEN";
    });

    // Compute distance & sorting in memory (fast for <=60 items and supports GPS Haversine + quick_join)
    const enriched = filteredPosts.map((post) => {
      const lifecycle = getSquadLifecycle(post, nowMs);
      const coords =
        post.latitude != null && post.longitude != null
          ? { lat: post.latitude, lng: post.longitude }
          : !post.isOnline && CITY_COORDINATES[post.city]
          ? CITY_COORDINATES[post.city]
          : null;

      const distanceKm =
        hasGps && coords ? haversineDistanceKm(userLat!, userLng!, coords.lat, coords.lng) : null;

      const likeCount = post.reactions.filter((r) => r.type === "LIKE").length;
      const bookmarkCount = post.reactions.filter((r) => r.type === "BOOKMARK").length;
      const isLiked = actorKey
        ? post.reactions.some((r) => r.type === "LIKE" && r.actorKey === actorKey)
        : false;
      const isBookmarked = actorKey
        ? post.reactions.some((r) => r.type === "BOOKMARK" && r.actorKey === actorKey)
        : false;

      // Quick-join score: prioritize open upcoming squads that are close in time AND close in distance
      const hoursUntilStart = (post.startTime.getTime() - nowMs) / (1000 * 60 * 60);
      const isUpcoming = hoursUntilStart > -1;
      const timePenalty = isUpcoming ? Math.max(0, hoursUntilStart) : 9999;
      const distPenalty = distanceKm !== null ? distanceKm * 0.6 : post.isOnline ? 8 : 50;
      const statusPenalty = post.status === "OPEN" ? 0 : 10000;
      const quickJoinScore = statusPenalty + timePenalty + distPenalty;

      return {
        post,
        lifecycle,
        distanceKm,
        likeCount,
        bookmarkCount,
        isLiked,
        isBookmarked,
        quickJoinScore,
      };
    });

    if (sort === "soonest") {
      enriched.sort((a, b) => a.post.startTime.getTime() - b.post.startTime.getTime());
    } else if (sort === "duration_asc") {
      enriched.sort((a, b) => a.post.durationMinutes - b.post.durationMinutes);
    } else if (sort === "duration_desc") {
      enriched.sort((a, b) => b.post.durationMinutes - a.post.durationMinutes);
    } else if (sort === "nearest") {
      enriched.sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999));
    } else if (sort === "quick_join") {
      enriched.sort((a, b) => a.quickJoinScore - b.quickJoinScore);
    }

    // Also compute top 4 Quick-Join squads for the home highlight strip
    const quickJoinCandidates = [...enriched]
      .filter((item) => item.post.status === "OPEN")
      .sort((a, b) => a.quickJoinScore - b.quickJoinScore)
      .slice(0, 5);

    const formatForGuest = (item: (typeof enriched)[number]) => ({
      id: item.post.id,
      locked: true as const,
      title: item.post.title,
      category: item.post.category,
      customCategory: item.post.customCategory,
      isPoliticalOrReligious: isSensitiveCategory(
        item.post.category,
        item.post.isPoliticalOrReligious
      ),
      isOnline: item.post.isOnline,
      city: item.post.city,
      likeCount: item.likeCount,
      bookmarkCount: item.bookmarkCount,
      isLiked: item.isLiked,
      isBookmarked: item.isBookmarked,
    });

    const formatForMember = (item: (typeof enriched)[number]) => {
      const { post } = item;
      const isAnon = post.authorAnonymous || post.author.isAnonymous;
      const memberCount = post.members.length;
      const isJoined = post.members.some((m) => m.userId === currentUser!.id);
      const isHost = post.authorId === currentUser!.id;

      return {
        id: post.id,
        locked: false as const,
        title: post.title,
        category: post.category,
        customCategory: post.customCategory,
        isPoliticalOrReligious: isSensitiveCategory(post.category, post.isPoliticalOrReligious),
        isOnline: post.isOnline,
        city: post.city,
        district: post.district,
        locationDetail: post.locationDetail,
        googleMapsUrl: post.googleMapsUrl,
        latitude: post.latitude,
        longitude: post.longitude,
        distanceKm: item.distanceKm,
        recruitEndTime: post.recruitEndTime ? post.recruitEndTime.toISOString() : null,
        startTime: post.startTime.toISOString(),
        durationMinutes: post.durationMinutes,
        timeFlexibility: post.timeFlexibility,
        costType: post.costType,
        vibeTags: post.vibeTags,
        description: post.description,
        maxMembers: post.maxMembers,
        memberCount,
        status: post.status,
        isActivityEnded: item.lifecycle.isActivityEnded,
        isRecruitExpired: item.lifecycle.isRecruitExpired,
        isJoined,
        isHost,
        commentCount: post._count.comments,
        messageCount: post._count.messages,
        likeCount: item.likeCount,
        bookmarkCount: item.bookmarkCount,
        isLiked: item.isLiked,
        isBookmarked: item.isBookmarked,
        createdAt: post.createdAt.toISOString(),
        author: {
          id: isAnon ? null : post.author.id,
          displayName: getPublicUserName(post.author, post.authorAnonymous),
          isAnonymous: isAnon,
          image: isAnon ? null : post.author.image,
          avatarColor: post.author.avatarColor,
        },
      };
    };

    if (!currentUser) {
      return NextResponse.json({
        authenticated: false,
        cityCounts,
        quickJoin: quickJoinCandidates.map(formatForGuest),
        posts: enriched.map(formatForGuest),
      });
    }

    return NextResponse.json({
      authenticated: true,
      cityCounts,
      quickJoin: quickJoinCandidates.map(formatForMember),
      posts: enriched.map(formatForMember),
    });
  } catch (error) {
    console.error("GET /api/posts error:", error);
    return NextResponse.json({ error: "載入揪團資料失敗" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先透過 Google 或 LINE 登入才能發起揪團" }, { status: 401 });
    }

    const limit = checkCooldown(`post:${currentUser.id}`, 30_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `發團速度太快囉，請 ${limit.retryAfterSec} 秒後再試` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "欄位格式有誤" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const mod = checkProhibitedContent(data.title, data.description, data.locationDetail, data.customCategory);
    if (mod.blocked) {
      return NextResponse.json({ error: mod.reason }, { status: 400 });
    }
    if (
      data.recruitEndTime &&
      new Date(data.recruitEndTime).getTime() > new Date(data.startTime).getTime()
    ) {
      return NextResponse.json(
        { error: "徵求期截止時間不能晚於活動開始時間" },
        { status: 400 }
      );
    }
    if ((data.category === "offline_other" || data.category === "online_other") && !data.customCategory.trim()) {
      return NextResponse.json({ error: "選擇「其它」時，請填寫自訂活動類別名稱" }, { status: 400 });
    }
    const isOnline = data.isOnline || data.city === "線上" || data.category === "online_other";
    const city = isOnline ? "線上" : data.city;

    const fallbackCoords = !isOnline ? CITY_COORDINATES[city] : null;
    const latitude = isOnline ? null : data.latitude ?? fallbackCoords?.lat ?? null;
    const longitude = isOnline ? null : data.longitude ?? fallbackCoords?.lng ?? null;

    const post = await prisma.squadPost.create({
      data: {
        authorId: currentUser.id,
        title: data.title,
        category: data.category,
        customCategory:
          data.category === "offline_other" || data.category === "online_other"
            ? data.customCategory.trim()
            : "",
        isOnline,
        city,
        district: isOnline ? "線上組隊" : data.district,
        locationDetail: data.locationDetail,
        googleMapsUrl: isOnline ? "" : data.googleMapsUrl,
        latitude,
        longitude,
        recruitEndTime: data.recruitEndTime ? new Date(data.recruitEndTime) : null,
        startTime: new Date(data.startTime),
        durationMinutes: data.durationMinutes,
        timeFlexibility: data.timeFlexibility,
        costType: data.costType,
        vibeTags: data.vibeTags,
        description: data.description,
        maxMembers: data.maxMembers,
        authorAnonymous: data.authorAnonymous,
        isPoliticalOrReligious: isSensitiveCategory(data.category, data.isPoliticalOrReligious),
        agreedDisclaimerAt: new Date(),
        disclaimerVersion: TERMS_VERSION,
        members: {
          create: {
            userId: currentUser.id,
            status: "APPROVED",
            note: "主揪",
          },
        },
        messages: {
          create: {
            senderId: currentUser.id,
            content: "揪團建立完成！歡迎大家 +1 加入，在這裡輕鬆聊天協調時間地點～",
          },
        },
      },
    });

    return NextResponse.json({ id: post.id, post }, { status: 201 });
  } catch (error) {
    console.error("POST /api/posts error:", error);
    return NextResponse.json({ error: "建立揪團失敗" }, { status: 500 });
  }
}
