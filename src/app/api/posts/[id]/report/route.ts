import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";

const reportSchema = z.object({
  reason: z.enum(["spam", "harassment", "fake", "unsafe", "other"]),
  detail: z.string().trim().max(300).optional().default(""),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入才能檢舉" }, { status: 401 });
    }

    const post = await prisma.squadPost.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!post) {
      return NextResponse.json({ error: "找不到此揪團" }, { status: 404 });
    }
    if (post.authorId === currentUser.id) {
      return NextResponse.json({ error: "無法檢舉自己發起的揪團" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "請選擇檢舉原因" }, { status: 400 });
    }

    await prisma.report.upsert({
      where: {
        postId_reporterId: {
          postId: id,
          reporterId: currentUser.id,
        },
      },
      update: {
        reason: parsed.data.reason,
        detail: parsed.data.detail,
      },
      create: {
        postId: id,
        reporterId: currentUser.id,
        reason: parsed.data.reason,
        detail: parsed.data.detail,
      },
    });

    // Auto-hide post if >= 3 unique users have reported it (Notice & Takedown)
    const reportCount = await prisma.report.count({ where: { postId: id } });
    if (reportCount >= 3) {
      await prisma.squadPost.update({
        where: { id },
        data: { status: "HIDDEN" },
      });
    }

    return NextResponse.json({
      ok: true,
      autoHidden: reportCount >= 3,
      message: "已收到你的檢舉，感謝一起維護社群安全！",
    });
  } catch (error) {
    console.error("POST /api/posts/[id]/report error:", error);
    return NextResponse.json({ error: "檢舉送出失敗" }, { status: 500 });
  }
}
