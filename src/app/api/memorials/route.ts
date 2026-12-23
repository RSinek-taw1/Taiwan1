import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { checkGuestRateLimit } from "@/lib/guestRateLimit";

export async function GET() {
  const session = await auth();
  const memorials = await prisma.petMemorial.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: "desc" },
    take: 40,
    include: {
      owner: { select: { displayName: true } },
      messages: {
        orderBy: { createdAt: "asc" },
        take: 40,
      },
    },
  });

  return NextResponse.json({
    isLoggedIn: Boolean(session?.user?.id),
    memorials,
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先領取訪客通行證或登入再建立彩虹橋紀念館" }, { status: 401 });
  }
  const limit = await checkGuestRateLimit(session.user.id, "memorial");
  if (!limit.allowed) {
    return NextResponse.json({ error: limit.error }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const petName = String(body?.petName || "").trim();
  if (!petName) {
    return NextResponse.json({ error: "請輸入毛孩名字" }, { status: 400 });
  }

  const memorial = await prisma.petMemorial.create({
    data: {
      ownerId: session.user.id,
      petName: petName.slice(0, 40),
      breed: String(body?.breed || "黃金獵犬").slice(0, 40),
      photoUrl: typeof body?.photoUrl === "string" ? body.photoUrl.slice(0, 400000) : "",
      birthYear: String(body?.birthYear || "").slice(0, 12),
      passedDate: String(body?.passedDate || "").slice(0, 20),
      personality: String(body?.personality || "溫柔黏人"),
      favoriteThing: String(body?.favoriteThing || "雞肉乾與散步").slice(0, 80),
      catchphrase: String(body?.catchphrase || "汪！我一直在雲端守護你喔").slice(0, 80),
      story: String(body?.story || "").slice(0, 1500),
      messages: {
        create: {
          senderName: petName,
          role: "PET",
          content: `主人～我來到彩虹橋這裡安頓好了！這裡陽光好暖、草地好軟，還有好多${String(
            body?.favoriteThing || "好吃的零食"
          )}。想我的時候隨時點開這裡跟我說說話喔！${String(
            body?.catchphrase || "汪！我一直都在你身邊。"
          )}`,
        },
      },
    },
    include: {
      owner: { select: { displayName: true } },
      messages: true,
    },
  });

  return NextResponse.json({ memorial }, { status: 201 });
}
