import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { checkGuestRateLimit } from "@/lib/guestRateLimit";

const VALID_SECTIONS = ["VET", "FOOD", "HOME", "ADOPT", "FUNDRAISE"];

export async function GET(req: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(req.url);
  const section = searchParams.get("section") || "VET";
  const city = searchParams.get("city") || "";

  const where: Record<string, unknown> = {};
  if (VALID_SECTIONS.includes(section)) where.section = section;
  if (city && city !== "全台灣") where.city = city;

  const items = await prisma.petResource.findMany({
    where,
    orderBy: [{ is24Hour: "desc" }, { createdAt: "desc" }],
    take: 60,
    include: {
      author: {
        select: {
          displayName: true,
          isVerifiedKeeper: true,
        },
      },
    },
  });

  return NextResponse.json({
    isLoggedIn: Boolean(session?.user?.id),
    items,
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先領取訪客通行證或登入再分享情報" }, { status: 401 });
  }
  const limit = await checkGuestRateLimit(session.user.id, "resource");
  if (!limit.allowed) {
    return NextResponse.json({ error: limit.error }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const section = String(body?.section || "VET");
  const title = String(body?.title || "").trim();
  const content = String(body?.content || "").trim();

  if (!VALID_SECTIONS.includes(section) || !title || !content) {
    return NextResponse.json({ error: "請填寫完整標題與內容" }, { status: 400 });
  }

  const created = await prisma.petResource.create({
    data: {
      authorId: session.user.id,
      section,
      title: title.slice(0, 80),
      summary: String(body?.summary || "").slice(0, 140),
      content: content.slice(0, 2500),
      photoUrl: typeof body?.photoUrl === "string" ? body.photoUrl.slice(0, 400000) : "",
      city: String(body?.city || "台北市"),
      district: String(body?.district || "").slice(0, 30),
      address: String(body?.address || "").slice(0, 150),
      googleMapsUrl: String(body?.googleMapsUrl || "").slice(0, 300),
      externalUrl: String(body?.externalUrl || "").slice(0, 300),
      tags: String(body?.tags || "").slice(0, 120),
      is24Hour: Boolean(body?.is24Hour ?? false),
      targetAmount: Math.max(0, Number(body?.targetAmount) || 0),
    },
  });

  return NextResponse.json({ item: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const id = String(body?.id || "");
  if (!id) return NextResponse.json({ error: "缺少 id" }, { status: 400 });
  const updated = await prisma.petResource.update({
    where: { id },
    data: { likesCount: { increment: 1 } },
  });
  return NextResponse.json({ likesCount: updated.likesCount });
}
