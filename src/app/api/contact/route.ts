import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";
import { checkCooldown } from "@/lib/rateLimit";
import { getPublicUserName } from "@/lib/constants";

const contactSchema = z.object({
  senderName: z.string().trim().max(30).optional().default(""),
  contactInfo: z.string().trim().max(80).optional().default(""),
  content: z.string().trim().min(3, "私信內容至少 3 個字").max(1000, "私信最多 1000 字"),
});

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const ip = request.headers.get("x-forwarded-for") || "local";
    const rateKey = currentUser ? `contact:u:${currentUser.id}` : `contact:ip:${ip}`;
    const limit = checkCooldown(rateKey, 30_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `傳送太快囉，請 ${limit.retryAfterSec} 秒後再私信站長` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "請填寫私信內容" },
        { status: 400 }
      );
    }

    const senderName =
      parsed.data.senderName ||
      (currentUser ? getPublicUserName(currentUser) : "匿名夥伴");

    await prisma.contactMessage.create({
      data: {
        senderId: currentUser?.id ?? null,
        senderName,
        contactInfo: parsed.data.contactInfo,
        content: parsed.data.content,
      },
    });

    return NextResponse.json(
      { ok: true, message: "已成功傳送私信給站長卡皮88！" },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json({ error: "私信傳送失敗，請稍後再試" }, { status: 500 });
  }
}
