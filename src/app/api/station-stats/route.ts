import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CHARITY_MERCH_ITEMS } from "@/lib/petConstants";

export async function GET() {
  const [sos, care, pets, vets, adopt, merchOrders, memorials] = await Promise.all([
    prisma.petCareRequest.count({
      where: { status: { in: ["OPEN", "IN_PROGRESS"] }, isEmergency: true },
    }),
    prisma.petCareRequest.count({
      where: { status: { in: ["OPEN", "IN_PROGRESS"] }, isEmergency: false },
    }),
    prisma.pet.count({
      where: { isPassedAway: false },
    }),
    prisma.petResource.count({
      where: { section: { in: ["VET", "FOOD", "HOME"] } },
    }),
    prisma.petResource.count({
      where: { section: { in: ["ADOPT", "FUNDRAISE"] } },
    }),
    prisma.charityMerchOrder.count(),
    prisma.petMemorial.count({
      where: { isPublic: true },
    }),
  ]);

  return NextResponse.json(
    {
      sos,
      care,
      pets,
      vets,
      adopt,
      // 至少顯示目前已上架的公益義賣周邊款數，避免娃娃屋隔間顯示 0
      merch: Math.max(merchOrders, CHARITY_MERCH_ITEMS.length),
      memorials,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    }
  );
}
