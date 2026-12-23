import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [sos, care, pets, vets, adopt, merch, memorials] = await Promise.all([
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

  return NextResponse.json({
    sos,
    care,
    pets,
    vets,
    adopt,
    merch,
    memorials,
  });
}
