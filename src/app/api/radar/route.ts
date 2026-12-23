import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { applyPrivacyJitter, getAreaCenter } from "@/lib/geoPrivacy";
import type { RadarPin } from "@/components/PetRadarMap";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") || "";
  const district = searchParams.get("district") || "";

  const careWhere: Record<string, unknown> = {
    status: { in: ["OPEN", "IN_PROGRESS"] },
  };
  if (city && city !== "全台灣") careWhere.city = city;
  if (district && district !== "全區") careWhere.district = district;

  const petWhere: Record<string, unknown> = {
    isPassedAway: false,
  };
  if (city && city !== "全台灣") petWhere.city = city;
  if (district && district !== "全區") petWhere.district = district;

  const [careRows, petRows] = await Promise.all([
    prisma.petCareRequest.findMany({
      where: careWhere,
      orderBy: [{ isEmergency: "desc" }, { createdAt: "desc" }],
      take: 80,
      include: {
        author: {
          select: {
            displayName: true,
            isVerifiedKeeper: true,
          },
        },
        pet: {
          select: {
            name: true,
            avatarUrl: true,
          },
        },
      },
    }),
    prisma.pet.findMany({
      where: petWhere,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        owner: {
          select: {
            displayName: true,
            city: true,
            district: true,
            isVerifiedKeeper: true,
          },
        },
      },
    }),
  ]);

  const pins: RadarPin[] = [];

  for (const row of careRows) {
    const base =
      row.latitude && row.longitude
        ? { lat: row.latitude, lng: row.longitude }
        : getAreaCenter(row.city, row.district);
    // 非緊急到府照顧一律套用穩定隱私偏移，保護飼主住址
    const safeCoords = row.isEmergency
      ? base
      : applyPrivacyJitter(base.lat, base.lng, `care-${row.id}`);

    pins.push({
      id: row.id,
      kind: row.isEmergency ? "SOS" : "CARE",
      title: row.title,
      subtitle: row.description.slice(0, 60),
      city: row.city,
      district: row.district,
      neighborhood: row.district ? `${row.district}生活圈` : "附近生活圈",
      lat: safeCoords.lat,
      lng: safeCoords.lng,
      avatarUrl: row.photoUrl || row.pet?.avatarUrl || "",
      ownerName: row.author.displayName,
      isVerifiedKeeper: row.author.isVerifiedKeeper,
      hasHomeCamera: row.hasHomeCamera,
    });
  }

  for (const pet of petRows) {
    const petCity = pet.city || pet.owner.city || "台北市";
    const petDistrict = pet.district || pet.owner.district || "";
    const base =
      pet.approxLat && pet.approxLng
        ? { lat: pet.approxLat, lng: pet.approxLng }
        : getAreaCenter(petCity, petDistrict);
    const safeCoords =
      pet.approxLat && pet.approxLng
        ? base
        : applyPrivacyJitter(base.lat, base.lng, `pet-${pet.id}`);

    pins.push({
      id: `pet-${pet.id}`,
      kind: "PET",
      title: `${pet.name}（${pet.breed}）`,
      subtitle: pet.personality || "平常在附近散步，歡迎鄰居狗友認識互助！",
      city: petCity,
      district: petDistrict,
      neighborhood: pet.neighborhood || (petDistrict ? `${petDistrict}生活圈` : "附近公園"),
      lat: safeCoords.lat,
      lng: safeCoords.lng,
      avatarUrl: pet.avatarUrl || "",
      ownerName: pet.owner.displayName,
      isVerifiedKeeper: pet.owner.isVerifiedKeeper,
      hasHomeCamera: pet.hasHomeCamera,
    });
  }

  return NextResponse.json({ pins });
}
