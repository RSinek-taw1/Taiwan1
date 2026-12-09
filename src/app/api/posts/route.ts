import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { getPublicUserName, SQUAD_CATEGORIES, TAIWAN_CITIES } from "@/lib/constants";

const createPostSchema = z.object({
  title: z.string().trim().min(3, "標題至少 3 個字").max(60, "標題最多 60 個字"),
  category: z.string().refine((v) => SQUAD_CATEGORIES.some((c) => c.id === v), "請選擇有效分類"),
  isOnline: z.boolean().default(false),
  city: z.string().refine((v) => (TAIWAN_CITIES as readonly string[]).includes(v), "請選擇有效縣市或線上"),
  district: z.string().trim().max(30).optional().default(""),
  locationDetail: z.string().trim().min(2, "請填寫集合地點或線上方式").max(120),
  startTime: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "請選擇有效時間"),
  timeFlexibility: z.string().trim().max(40).optional().default("準時集合"),
  description: z.string().trim().min(5, "請輸入至少 5 字的活動說明").max(1000),
  maxMembers: z.number().int().min(2).max(50).default(4),
  authorAnonymous: z.boolean().default(false),
});

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city") || "";
    const category = searchParams.get("category") || "";
    const q = (searchParams.get("q") || "").trim();
    const timeFilter = searchParams.get("time") || "all";
    const mine = searchParams.get("mine") || "";

    const where: Record<string, unknown> = {};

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
        // Guests can only search by title
        where.title = { contains: q };
      }
    }

    if (currentUser && mine === "hosted") {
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

    // STRICT GUEST ISOLATION: Only select title, city, isOnline, category for guests
    if (!currentUser) {
      const guestPosts = await prisma.squadPost.findMany({
        where,
        select: {
          id: true,
          title: true,
          category: true,
          isOnline: true,
          city: true,
        },
        orderBy: { createdAt: "desc" },
        take: 40,
      });

      return NextResponse.json({
        authenticated: false,
        posts: guestPosts.map((p) => ({
          ...p,
          locked: true,
        })),
      });
    }

    const posts = await prisma.squadPost.findMany({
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
        _count: {
          select: { comments: true, messages: true },
        },
      },
      orderBy: [{ createdAt: "desc" }],
      take: 50,
    });

    const formatted = posts.map((post) => {
      const isAnon = post.authorAnonymous || post.author.isAnonymous;
      const memberCount = post.members.length;
      const isJoined = post.members.some((m) => m.userId === currentUser.id);
      const isHost = post.authorId === currentUser.id;

      return {
        id: post.id,
        locked: false,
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
        memberCount,
        status: post.status,
        isJoined,
        isHost,
        commentCount: post._count.comments,
        messageCount: post._count.messages,
        createdAt: post.createdAt.toISOString(),
        author: {
          id: isAnon ? null : post.author.id,
          displayName: getPublicUserName(post.author, post.authorAnonymous),
          isAnonymous: isAnon,
          image: isAnon ? null : post.author.image,
          avatarColor: post.author.avatarColor,
        },
      };
    });

    return NextResponse.json({
      authenticated: true,
      posts: formatted,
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

    const body = await request.json();
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "欄位格式有誤" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isOnline = data.isOnline || data.city === "線上";
    const city = isOnline ? "線上" : data.city;

    const post = await prisma.squadPost.create({
      data: {
        authorId: currentUser.id,
        title: data.title,
        category: data.category,
        isOnline,
        city,
        district: isOnline ? "線上組隊" : data.district,
        locationDetail: data.locationDetail,
        startTime: new Date(data.startTime),
        timeFlexibility: data.timeFlexibility,
        description: data.description,
        maxMembers: data.maxMembers,
        authorAnonymous: data.authorAnonymous,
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
