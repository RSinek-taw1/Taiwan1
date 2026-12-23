import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { checkGuestRateLimit } from "@/lib/guestRateLimit";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const petId = searchParams.get("petId") || "";
  const stageTag = searchParams.get("stage") || "";

  const where: Record<string, unknown> = {};
  if (petId) where.petId = petId;
  if (stageTag && stageTag !== "ALL") where.stageTag = stageTag;

  const entries = await prisma.petDiaryEntry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 60,
    include: {
      pet: {
        select: {
          id: true,
          name: true,
          breed: true,
          avatarUrl: true,
          birthDate: true,
        },
      },
      author: {
        select: {
          displayName: true,
          city: true,
          district: true,
        },
      },
    },
  });

  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先領取訪客通行證或登入再發布每日一照" }, { status: 401 });
  }

  const limit = await checkGuestRateLimit(session.user.id, "diary");
  if (!limit.allowed) {
    return NextResponse.json({ error: limit.error }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const petId = String(body?.petId || "");
  const caption = String(body?.caption || "").trim();
  if (!petId || !caption) {
    return NextResponse.json({ error: "請選擇毛孩並寫下一句今天的小紀錄" }, { status: 400 });
  }

  const pet = await prisma.pet.findUnique({ where: { id: petId } });
  if (!pet || pet.ownerId !== session.user.id) {
    return NextResponse.json({ error: "只能為自己建立的毛孩發布每日一照" }, { status: 403 });
  }

  const entry = await prisma.petDiaryEntry.create({
    data: {
      petId,
      authorId: session.user.id,
      photoUrl: typeof body?.photoUrl === "string" ? body.photoUrl.slice(0, 400000) : "",
      caption: caption.slice(0, 600),
      mood: String(body?.mood || "日常開心"),
      stageTag: String(body?.stageTag || "成犬日常"),
      weightKg: body?.weightKg ? Number(body.weightKg) : null,
    },
  });

  return NextResponse.json({ entry }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const id = String(body?.id || "");
  if (!id) return NextResponse.json({ error: "缺少 id" }, { status: 400 });

  const updated = await prisma.petDiaryEntry.update({
    where: { id },
    data: { likesCount: { increment: 1 } },
  });
  return NextResponse.json({ likesCount: updated.likesCount });
}
