import { CITY_COORDINATES } from "@/lib/constants";

/**
 * 常用行政區中心點（若飼主未手動點地圖，系統也能自動落在正確行政區生活圈）
 */
export const DISTRICT_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "台北市:大安區": { lat: 25.0267, lng: 121.5434 },
  "台北市:信義區": { lat: 25.0306, lng: 121.5718 },
  "台北市:中山區": { lat: 25.0692, lng: 121.5335 },
  "台北市:中正區": { lat: 25.0324, lng: 121.5198 },
  "台北市:松山區": { lat: 25.0586, lng: 121.5579 },
  "台北市:內湖區": { lat: 25.083, lng: 121.5903 },
  "台北市:士林區": { lat: 25.095, lng: 121.5246 },
  "台北市:北投區": { lat: 25.132, lng: 121.5015 },
  "台北市:文山區": { lat: 24.9983, lng: 121.5704 },
  "台北市:南港區": { lat: 25.0552, lng: 121.6068 },
  "台北市:萬華區": { lat: 25.0345, lng: 121.4995 },
  "台北市:大同區": { lat: 25.0634, lng: 121.513 },
  "新北市:板橋區": { lat: 25.0119, lng: 121.4628 },
  "新北市:新店區": { lat: 24.9678, lng: 121.5417 },
  "新北市:中和區": { lat: 24.9994, lng: 121.4987 },
  "新北市:永和區": { lat: 25.0079, lng: 121.5159 },
  "新北市:三重區": { lat: 25.0615, lng: 121.4867 },
  "新北市:新莊區": { lat: 25.0359, lng: 121.4326 },
  "新北市:淡水區": { lat: 25.1719, lng: 121.4434 },
  "桃園市:桃園區": { lat: 24.9936, lng: 121.301 },
  "桃園市:中壢區": { lat: 24.9652, lng: 121.2248 },
  "台中市:西屯區": { lat: 24.1631, lng: 120.6406 },
  "台中市:北屯區": { lat: 24.1823, lng: 120.6865 },
  "台中市:南屯區": { lat: 24.1381, lng: 120.6448 },
  "台中市:西區": { lat: 24.1426, lng: 120.6632 },
  "台南市:東區": { lat: 22.9896, lng: 120.2266 },
  "台南市:安平區": { lat: 22.9999, lng: 120.1656 },
  "高雄市:左營區": { lat: 22.6873, lng: 120.293 },
  "高雄市:鼓山區": { lat: 22.6517, lng: 120.2817 },
  "高雄市:苓雅區": { lat: 22.6273, lng: 120.3125 },
  "新竹市:東區": { lat: 24.7989, lng: 120.9967 },
  "新竹縣:竹北市": { lat: 24.8387, lng: 121.0177 },
};

export function getAreaCenter(city: string, district?: string): { lat: number; lng: number } {
  if (district) {
    const exact = DISTRICT_COORDINATES[`${city}:${district}`];
    if (exact) return exact;
  }
  return CITY_COORDINATES[city] || { lat: 25.033, lng: 121.5654 };
}

/**
 * 隱私模糊偏移：將座標隨機或依 seed 穩定偏移約 160~260 公尺，
 * 確保公開地圖只顯示「里／公園生活圈」，絕對不會暴露飼主精確門牌。
 */
export function applyPrivacyJitter(
  lat: number,
  lng: number,
  seed?: string
): { lat: number; lng: number } {
  let angleRad: number;
  let distMeters: number;

  if (seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) | 0;
    }
    const norm1 = (Math.abs(hash) % 3600) / 3600;
    const norm2 = (Math.abs((hash >> 5) * 17) % 1000) / 1000;
    angleRad = norm1 * Math.PI * 2;
    distMeters = 160 + norm2 * 100; // 160m ~ 260m
  } else {
    angleRad = Math.random() * Math.PI * 2;
    distMeters = 160 + Math.random() * 100;
  }

  const dLat = (distMeters * Math.cos(angleRad)) / 111320;
  const dLng =
    (distMeters * Math.sin(angleRad)) / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));

  return {
    lat: Math.round((lat + dLat) * 100000) / 100000,
    lng: Math.round((lng + dLng) * 100000) / 100000,
  };
}
