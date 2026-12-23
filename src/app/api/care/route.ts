import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CITY_COORDINATES } from "@/lib/constants";

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET(req: NextRequest) {
  const session = await auth();
  const isLoggedIn = Boolean(session?.user?.id);
  const { searchParams } = new URL(req.url);

  const city = searchParams.get("city") || "";
  const district = searchParams.get("district") || "";
  const type = searchParams.get("type") || "";
  const emergencyOnly = searchParams.get("emergency") === "1";
  const q = (searchParams.get("q") || "").trim();
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");
  const userLat = latParam ? Number(latParam) : null;
  const userLng = lngParam ? Number(lngParam) : null;

  const where: Record<string, unknown> = {
    status: { in: ["OPEN", "IN_PROGRESS"] },
  };
  if (city && city !== "全台灣") where.city = city;
  if (district && district !== "全區") where.district = district;
  if (type && type !== "ALL") where.requestType = type;
  if (emergencyOnly) where.isEmergency = true;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { district: { contains: q, mode: "insensitive" } },
      { recommendedVet: { contains: q, mode: "insensitive" } },
    ];
  }

  const rows = await prisma.petCareRequest.findMany({
    where,
    orderBy: [{ isEmergency: "desc" }, { createdAt: "desc" }],
    take: 80,
    include: {
      author: {
        select: {
          id: true,
          displayName: true,
          image: true,
          isVerifiedKeeper: true,
          keeperHelpCount: true,
        },
      },
      pet: {
        select: {
          id: true,
          name: true,
          breed: true,
          avatarUrl: true,
          vetName: true,
        },
      },
      claims: {
        where: { status: "APPROVED" },
        include: {
          helper: {
            select: {
              id: true,
              displayName: true,
              isVerifiedKeeper: true,
            },
          },
        },
      },
    },
  });

  // 計算距離與安全隱私過濾
  const items = rows.map((row) => {
    const coords =
      row.latitude && row.longitude
        ? { lat: row.latitude, lng: row.longitude }
        : CITY_COORDINATES[row.city];
    const distanceKm =
      userLat !== null && userLng !== null && coords
        ? Math.round(haversineKm(userLat, userLng, coords.lat, coords.lng) * 10) / 10
        : null;

    let parsedSlots: string[] = [];
    try {
      const parsed = JSON.parse(row.dateSlots || "[]");
      if (Array.isArray(parsed)) parsedSlots = parsed.map(String);
    } catch {
      parsedSlots = [];
    }

    return {
      id: row.id,
      requestType: row.requestType,
      isEmergency: row.isEmergency,
      title: row.title,
      description: isLoggedIn || row.isEmergency ? row.description : "登入後即可查看完整照顧說明與聯絡方式",
      photoUrl: row.photoUrl,
      city: row.city,
      district: row.district,
      locationDetail: isLoggedIn || row.isEmergency ? row.locationDetail : "登入後顯示詳細門牌或集合點",
      googleMapsUrl: isLoggedIn || row.isEmergency ? row.googleMapsUrl : "",
      hasHomeCamera: row.hasHomeCamera,
      requireVerifiedKeeper: row.requireVerifiedKeeper,
      dateSlots: parsedSlots,
      startTime: row.startTime,
      durationMinutes: row.durationMinutes,
      rewardNote: row.rewardNote,
      recommendedVet: row.recommendedVet,
      status: row.status,
      createdAt: row.createdAt,
      distanceKm,
      author: isLoggedIn
        ? row.author
        : {
            id: "",
            displayName: "愛狗飼主（登入可見）",
            image: null,
            isVerifiedKeeper: row.author.isVerifiedKeeper,
            keeperHelpCount: row.author.keeperHelpCount,
          },
      pet: row.pet,
      claims: row.claims.map((c) => ({
        id: c.id,
        helperId: isLoggedIn ? c.helperId : "",
        helperName: isLoggedIn ? c.helper.displayName : "熱心飼主",
        helperVerified: c.helper.isVerifiedKeeper,
        claimedDates: c.claimedDates ? c.claimedDates.split(",").filter(Boolean) : [],
        note: isLoggedIn ? c.note : "",
      })),
      isOwner: Boolean(session?.user?.id && session.user.id === row.authorId),
      hasClaimed: Boolean(
        session?.user?.id && row.claims.some((c) => c.helperId === session.user?.id)
      ),
    };
  });

  if (userLat !== null && userLng !== null) {
    items.sort((a, b) => {
      if (a.isEmergency !== b.isEmergency) return a.isEmergency ? -1 : 1;
      return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
    });
  }

  // 統計各縣市進行中件數（供台灣向量地圖顯示）
  const allOpen = await prisma.petCareRequest.groupBy({
    by: ["city"],
    where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
    _count: { _all: true },
  });
  const cityCounts: Record<string, number> = {};
  for (const g of allOpen) {
    cityCounts[g.city] = g._count._all;
  }

  return NextResponse.json({
    isLoggedIn,
    items,
    cityCounts,
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入 Google 或 LINE 帳號" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "無效的請求格式" }, { status: 400 });
  }

  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const requestType = String(body.requestType || "CARE_WALK");
  const city = String(body.city || "台北市");
  const district = String(body.district || "").trim();
  const isEmergency = requestType === "SOS_LOST" || requestType === "SOS_RESCUE";

  if (!title || !description) {
    return NextResponse.json({ error: "請填寫標題與詳細說明" }, { status: 400 });
  }

  const dateSlots = Array.isArray(body.dateSlots)
    ? body.dateSlots.map(String).filter(Boolean).slice(0, 14)
    : [];

  const coords = CITY_COORDINATES[city];
  const created = await prisma.petCareRequest.create({
    data: {
      authorId: session.user.id,
      petId: body.petId ? String(body.petId) : null,
      requestType,
      isEmergency,
      title: title.slice(0, 80),
      description: description.slice(0, 2000),
      photoUrl: typeof body.photoUrl === "string" ? body.photoUrl.slice(0, 400000) : "",
      city,
      district: district.slice(0, 30),
      locationDetail: String(body.locationDetail || "").slice(0, 200),
      googleMapsUrl: String(body.googleMapsUrl || "").slice(0, 300),
      latitude: typeof body.latitude === "number" ? body.latitude : coords?.lat ?? null,
      longitude: typeof body.longitude === "number" ? body.longitude : coords?.lng ?? null,
      hasHomeCamera: Boolean(body.hasHomeCamera ?? true),
      requireVerifiedKeeper: Boolean(body.requireVerifiedKeeper ?? false),
      dateSlots: JSON.stringify(dateSlots),
      startTime: body.startTime ? new Date(body.startTime) : new Date(),
      durationMinutes: Math.max(15, Math.min(1440, Number(body.durationMinutes) || 60)),
      rewardNote: String(body.rewardNote || "飼主互助無償／感謝心意").slice(0, 100),
      recommendedVet: String(body.recommendedVet || "").slice(0, 120),
    },
  });

  return NextResponse.json({ id: created.id, item: created }, { status: 201 });
}
