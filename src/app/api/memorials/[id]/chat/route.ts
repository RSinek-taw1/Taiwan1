import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { generateMemorialAiReply } from "@/lib/petAi";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const content = String(body?.content || "").trim();
  if (!content) {
    return NextResponse.json({ error: "請輸入想對毛孩說的話" }, { status: 400 });
  }

  const memorial = await prisma.petMemorial.findUnique({ where: { id } });
  if (!memorial) {
    return NextResponse.json({ error: "找不到紀念館" }, { status: 404 });
  }

  let senderName = "思念的家人";
  if (session?.user?.id) {
    const u = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { displayName: true },
    });
    if (u?.displayName) senderName = u.displayName;
  }

  const userMsg = await prisma.petMemorialMessage.create({
    data: {
      memorialId: id,
      senderId: session?.user?.id || null,
      senderName,
      role: "USER",
      content: content.slice(0, 600),
    },
  });

  const actorKey =
    session?.user?.id ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "anon";

  const { reply: petReplyText } = await generateMemorialAiReply({
    petName: memorial.petName,
    breed: memorial.breed,
    personality: memorial.personality,
    favoriteThing: memorial.favoriteThing,
    catchphrase: memorial.catchphrase,
    userMessage: content,
    actorKey,
  });

  const petMsg = await prisma.petMemorialMessage.create({
    data: {
      memorialId: id,
      senderName: memorial.petName,
      role: "PET",
      content: petReplyText,
    },
  });

  return NextResponse.json({ userMsg, petMsg }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const action = body?.action === "TREAT" ? "TREAT" : "CANDLE";

  const updated = await prisma.petMemorial.update({
    where: { id },
    data:
      action === "TREAT"
        ? { treatCount: { increment: 1 } }
        : { candleCount: { increment: 1 } },
  });

  return NextResponse.json({
    candleCount: updated.candleCount,
    treatCount: updated.treatCount,
  });
}
