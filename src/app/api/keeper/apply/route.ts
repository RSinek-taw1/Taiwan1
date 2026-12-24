import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ isLoggedIn: false });
  }
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      displayName: true,
      email: true,
      image: true,
      provider: true,
      city: true,
      district: true,
      isVerifiedKeeper: true,
      keeperStatus: true,
      keeperDistricts: true,
      keeperExperience: true,
      keeperHelpCount: true,
    },
  });
  return NextResponse.json({
    isLoggedIn: Boolean(user),
    isGuest: user?.provider === "guest",
    user,
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入再申請認證良人" }, { status: 401 });
  }
  const currentUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { provider: true },
  });
  if (currentUser?.provider === "guest") {
    return NextResponse.json(
      {
        error:
          "🛡️ 申請「🏅 認證良人」需先升級綁定 Google 或 LINE 正式帳號（升級後訪客資料會自動保留）！",
      },
      { status: 403 }
    );
  }
  const body = await req.json().catch(() => null);
  const city = String(body?.city || "台北市");
  const district = String(body?.district || "").trim();
  const keeperDistricts = String(body?.keeperDistricts || district).trim();
  const keeperExperience = String(body?.keeperExperience || "").trim();
  const keeperProofImage =
    typeof body?.keeperProofImage === "string"
      ? body.keeperProofImage.slice(0, 400000)
      : "";

  if (!keeperDistricts || !keeperExperience) {
    return NextResponse.json(
      { error: "請填寫可協助的行政區與養狗照護經驗" },
      { status: 400 }
    );
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      city,
      district: district.slice(0, 30),
      keeperDistricts: keeperDistricts.slice(0, 120),
      keeperExperience: keeperExperience.slice(0, 1000),
      keeperProofImage,
      keeperStatus: "PENDING",
    },
  });

  return NextResponse.json({
    ok: true,
    keeperStatus: updated.keeperStatus,
  });
}
