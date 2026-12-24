import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/lib/petConstants";

/**
 * PATCH /api/pets/[id]
 * 讓飼主更換自己毛孩的大頭貼（可上傳圖片或一鍵套用總站 Logo）
 */
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "請先登入再修改毛孩頭貼" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.pet.findUnique({ where: { id } });
  if (!existing || existing.ownerId !== session.user.id) {
    return NextResponse.json({ error: "只能修改自己建立的毛孩檔案" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const rawAvatar = typeof body?.avatarUrl === "string" ? body.avatarUrl.trim() : "";
  const nextAvatar =
    !rawAvatar || rawAvatar === "LOGO"
      ? BRAND.logoPhoto
      : rawAvatar.slice(0, 400000);

  const updated = await prisma.pet.update({
    where: { id },
    data: { avatarUrl: nextAvatar },
  });

  return NextResponse.json({ ok: true, pet: updated });
}
