import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { applyPrivacyJitter } from "@/lib/geoPrivacy";
import { BRAND } from "@/lib/petConstants";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id || null;

  const pets = await prisma.pet.findMany({
    where: { isPassedAway: false },
    orderBy: { createdAt: "desc" },
    take: 60,
    include: {
      owner: {
        select: {
          id: true,
          displayName: true,
          city: true,
          district: true,
          isVerifiedKeeper: true,
        },
      },
      _count: { select: { diaryEntries: true } },
    },
  });

  const myPets = userId ? pets.filter((p) => p.ownerId === userId) : [];

  return NextResponse.json({
    isLoggedIn: Boolean(userId),
    pets,
    myPets,
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入再建立毛孩檔案" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const name = String(body?.name || "").trim();
  if (!name) {
    return NextResponse.json({ error: "請輸入毛孩名字" }, { status: 400 });
  }

  const rawLat = typeof body?.approxLat === "number" ? body.approxLat : null;
  const rawLng = typeof body?.approxLng === "number" ? body.approxLng : null;
  const blurred =
    rawLat !== null && rawLng !== null ? applyPrivacyJitter(rawLat, rawLng) : null;

  const pet = await prisma.pet.create({
    data: {
      ownerId: session.user.id,
      name: name.slice(0, 40),
      species: String(body?.species || "DOG"),
      breed: String(body?.breed || "米克斯").slice(0, 40),
      gender: String(body?.gender || "未知"),
      birthDate: String(body?.birthDate || "").slice(0, 20),
      weightKg: body?.weightKg ? Number(body.weightKg) : null,
      avatarUrl:
        typeof body?.avatarUrl === "string" && body.avatarUrl.trim()
          ? body.avatarUrl.trim().slice(0, 400000)
          : BRAND.logoPhoto,
      personality: String(body?.personality || "").slice(0, 120),
      careNotes: String(body?.careNotes || "").slice(0, 300),
      vetName: String(body?.vetName || "").slice(0, 100),
      city: String(body?.city || "台北市").slice(0, 20),
      district: String(body?.district || "").slice(0, 30),
      neighborhood: String(body?.neighborhood || "").slice(0, 40),
      approxLat: blurred?.lat ?? null,
      approxLng: blurred?.lng ?? null,
      hasHomeCamera: Boolean(body?.hasHomeCamera ?? true),
      allowLobbyChat: Boolean(body?.allowLobbyChat ?? true),
    },
  });

  return NextResponse.json({ pet }, { status: 201 });
}
