import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CHARITY_MERCH_ITEMS } from "@/lib/petConstants";

export async function GET() {
  const orders = await prisma.charityMerchOrder.findMany({
    select: { quantity: true, unitPrice: true },
  });
  const totalOrders = orders.length;
  const totalAmount = orders.reduce((sum, o) => sum + o.quantity * o.unitPrice, 0);
  return NextResponse.json({
    totalOrders,
    totalAmount,
    items: CHARITY_MERCH_ITEMS,
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const body = await req.json().catch(() => null);
  const itemCode = String(body?.itemCode || "");
  const buyerName = String(body?.buyerName || "").trim();
  const contactInfo = String(body?.contactInfo || "").trim();
  const quantity = Math.max(1, Math.min(20, Number(body?.quantity) || 1));

  const merch = CHARITY_MERCH_ITEMS.find((i) => i.code === itemCode);
  if (!merch || !buyerName || !contactInfo) {
    return NextResponse.json(
      { error: "請選擇義賣商品並填寫姓名與聯絡方式" },
      { status: 400 }
    );
  }

  const order = await prisma.charityMerchOrder.create({
    data: {
      userId: session?.user?.id || null,
      itemCode: merch.code,
      itemName: merch.name,
      quantity,
      unitPrice: merch.price,
      buyerName: buyerName.slice(0, 60),
      contactInfo: contactInfo.slice(0, 120),
      note: String(body?.note || "").slice(0, 300),
    },
  });

  return NextResponse.json({ order }, { status: 201 });
}
