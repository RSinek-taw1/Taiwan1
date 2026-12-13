import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/auth";

function isAdminUser(user: { email: string | null; provider: string } | null): boolean {
  if (!user) return false;
  const raw = (process.env.ADMIN_EMAILS || "").trim();
  if (!raw) {
    // Allow testing /admin in local dev when ADMIN_EMAILS isn't set yet
    return process.env.NODE_ENV === "development";
  }
  const allowList = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Boolean(user.email && allowList.includes(user.email.toLowerCase()));
}

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "請先登入" }, { status: 401 });
    }
    if (!isAdminUser(currentUser)) {
      return NextResponse.json({ error: "僅限站長帳號存取管理後台" }, { status: 403 });
    }

    const [totalUsers, totalPosts, hiddenPosts, totalReports, reportedPosts, contactMessages] =
      await Promise.all([
        prisma.user.count(),
        prisma.squadPost.count(),
        prisma.squadPost.count({ where: { status: "HIDDEN" } }),
        prisma.report.count(),
        prisma.squadPost.findMany({
          where: {
            OR: [{ status: "HIDDEN" }, { reports: { some: {} } }],
          },
          include: {
            author: {
              select: { displayName: true, email: true, provider: true },
            },
            reports: {
              include: {
                reporter: { select: { displayName: true } },
              },
              orderBy: { createdAt: "desc" },
            },
          },
          orderBy: { updatedAt: "desc" },
          take: 50,
        }),
        prisma.contactMessage.findMany({
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
      ]);

    return NextResponse.json({
      stats: { totalUsers, totalPosts, hiddenPosts, totalReports, totalMessages: contactMessages.length },
      contactMessages: contactMessages.map((m) => ({
        id: m.id,
        senderName: m.senderName,
        contactInfo: m.contactInfo,
        content: m.content,
        isRead: m.isRead,
        createdAt: m.createdAt.toISOString(),
      })),
      reportedPosts: reportedPosts.map((p) => ({
        id: p.id,
        title: p.title,
        city: p.city,
        isOnline: p.isOnline,
        status: p.status,
        description: p.description,
        createdAt: p.createdAt.toISOString(),
        authorName: p.author.displayName,
        authorProvider: p.author.provider,
        reports: p.reports.map((r) => ({
          id: r.id,
          reason: r.reason,
          detail: r.detail,
          reporterName: r.reporter.displayName,
          createdAt: r.createdAt.toISOString(),
        })),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/reports error:", error);
    return NextResponse.json({ error: "載入審查資料失敗" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!isAdminUser(currentUser)) {
      return NextResponse.json({ error: "無權限" }, { status: 403 });
    }

    const body = await request.json();
    const postId = String(body.postId || "");
    const action = String(body.action || "");

    if (!postId) {
      return NextResponse.json({ error: "缺少貼文 ID" }, { status: 400 });
    }

    if (action === "hide") {
      await prisma.squadPost.update({ where: { id: postId }, data: { status: "HIDDEN" } });
      return NextResponse.json({ ok: true, message: "已下架隱藏此貼文" });
    }
    if (action === "restore") {
      await prisma.squadPost.update({ where: { id: postId }, data: { status: "OPEN" } });
      return NextResponse.json({ ok: true, message: "已恢復上架此貼文" });
    }
    if (action === "delete") {
      await prisma.squadPost.delete({ where: { id: postId } });
      return NextResponse.json({ ok: true, message: "已永久刪除此貼文" });
    }

    return NextResponse.json({ error: "無效的操作" }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/admin/reports error:", error);
    return NextResponse.json({ error: "操作失敗" }, { status: 500 });
  }
}
