import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/lib/petConstants";

/**
 * PATCH /api/profile
 * 讓登入使用者（包含正式會員與訪客）更換自己的大頭貼（可上傳圖片或一鍵套用總站 Logo）與暱稱
 */
export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入再更新個人資料" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "無效的請求格式" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};

  if (typeof body.image === "string") {
    const raw = body.image.trim();
    // 允許空字串（改用官方 Logo）、站內 /icons/ 路徑、https 圖片或壓縮後的 data:image/
    if (!raw || raw === "LOGO") {
      data.image = BRAND.logoPhoto;
    } else if (
      raw.startsWith("/icons/") ||
      raw.startsWith("https://") ||
      raw.startsWith("data:image/")
    ) {
      data.image = raw.slice(0, 400000);
    }
  }

  if (typeof body.displayName === "string" && body.displayName.trim()) {
    data.displayName = body.displayName.trim().slice(0, 24);
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "沒有需要更新的欄位" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data,
    select: {
      id: true,
      displayName: true,
      image: true,
    },
  });

  return NextResponse.json({ ok: true, user: updated });
}
