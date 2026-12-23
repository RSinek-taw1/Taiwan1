import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "a0920631102@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user || user.provider !== "google") return null;
  if (!user.email || !ADMIN_EMAILS.includes(user.email.toLowerCase())) return null;
  return user;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const [applicants, merchOrders] = await Promise.all([
    prisma.user.findMany({
      where: { keeperStatus: { in: ["PENDING", "APPROVED", "REJECTED"] } },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        displayName: true,
        email: true,
        city: true,
        district: true,
        isVerifiedKeeper: true,
        keeperStatus: true,
        keeperDistricts: true,
        keeperExperience: true,
        keeperProofImage: true,
        keeperHelpCount: true,
        updatedAt: true,
      },
    }),
    prisma.charityMerchOrder.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return NextResponse.json({ applicants, merchOrders });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const userId = String(body?.userId || "");
  const approve = Boolean(body?.approve);
  if (!userId) {
    return NextResponse.json({ error: "缺少 userId" }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      isVerifiedKeeper: approve,
      keeperStatus: approve ? "APPROVED" : "REJECTED",
    },
  });

  return NextResponse.json({ ok: true });
}
