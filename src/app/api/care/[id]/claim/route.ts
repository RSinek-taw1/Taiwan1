import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入再伸出援手！" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const claimedDates = Array.isArray(body.claimedDates)
    ? body.claimedDates.map(String).filter(Boolean).join(",")
    : String(body.claimedDates || "");
  const note = String(body.note || "").trim().slice(0, 300);

  const [request, user] = await Promise.all([
    prisma.petCareRequest.findUnique({ where: { id } }),
    prisma.user.findUnique({ where: { id: session.user.id } }),
  ]);

  if (!request) {
    return NextResponse.json({ error: "找不到這則互助請求" }, { status: 404 });
  }
  if (!request.isEmergency && user?.provider === "guest") {
    return NextResponse.json(
      {
        error:
          "🛡️ 為保護毛孩與居家安全，「報名到府照顧／接力遛狗」需先升級綁定 Google 或 LINE 正式帳號（10 秒完成，訪客資料會自動保留）！",
        requiresUpgrade: true,
      },
      { status: 403 }
    );
  }
  if (request.requireVerifiedKeeper && !user?.isVerifiedKeeper) {
    return NextResponse.json(
      {
        error:
          "飼主設定此到府任務「僅限🏅認證良人」接單，請先至個人專頁申請成為認證良人！",
      },
      { status: 403 }
    );
  }

  await prisma.petCareClaim.upsert({
    where: {
      requestId_helperId: {
        requestId: id,
        helperId: session.user.id,
      },
    },
    update: {
      claimedDates,
      note,
      status: "APPROVED",
    },
    create: {
      requestId: id,
      helperId: session.user.id,
      claimedDates,
      note,
      status: "APPROVED",
    },
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { keeperHelpCount: { increment: 1 } },
  });

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const status = String(body.status || "RESOLVED");

  const existing = await prisma.petCareRequest.findUnique({ where: { id } });
  if (!existing || existing.authorId !== session.user.id) {
    return NextResponse.json({ error: "只有發起飼主可以更新狀態" }, { status: 403 });
  }

  await prisma.petCareRequest.update({
    where: { id },
    data: { status: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].includes(status) ? status : "RESOLVED" },
  });

  return NextResponse.json({ ok: true });
}
