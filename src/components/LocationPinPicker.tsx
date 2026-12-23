"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair, ShieldCheck } from "lucide-react";
import { getAreaCenter } from "@/lib/geoPrivacy";

interface LocationPinPickerProps {
  city: string;
  district?: string;
  lat: number | null;
  lng: number | null;
  onChange: (coords: { lat: number; lng: number }) => void;
}

/**
 * 讓飼主在溫暖簡約街道地圖上點選「平常遛狗／生活圈大略位置」
 * 畫面上同步繪製 300m 半透明隱私光圈，明確告知絕不顯示精確門牌。
 */
export function LocationPinPicker({
  city,
  district,
  lat,
  lng,
  onChange,
}: LocationPinPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const [locating, setLocating] = useState(false);

  // 初始化地圖
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const center = lat && lng ? { lat, lng } : getAreaCenter(city, district);

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    // 使用台灣國土測繪中心 NLSC 臺灣通用電子地圖（完全免費免 API Key、繁體中文路名最清晰）
    L.tileLayer(
      "https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}",
      { maxZoom: 18, minZoom: 8 }
    ).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      const nextLat = Math.round(e.latlng.lat * 100000) / 100000;
      const nextLng = Math.round(e.latlng.lng * 100000) / 100000;
      onChange({ lat: nextLat, lng: nextLng });
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 當切換縣市或行政區且尚未手動點位時，移動到該區中心
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (lat === null || lng === null) {
      const c = getAreaCenter(city, district);
      map.flyTo([c.lat, c.lng], 14, { duration: 0.45 });
    }
  }, [city, district, lat, lng]);

  // 繪製 300m 隱私光圈與毛孩腳印點位
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
    if (circleRef.current) {
      circleRef.current.remove();
      circleRef.current = null;
    }

    if (lat !== null && lng !== null) {
      circleRef.current = L.circle([lat, lng], {
        radius: 300,
        color: "#f97316",
        weight: 2,
        fillColor: "#fdba74",
        fillOpacity: 0.28,
      }).addTo(map);

      markerRef.current = L.marker([lat, lng], {
        icon: L.divIcon({
          className: "",
          html: `<div style="transform:translate(-50%,-50%);width:36px;height:36px;border-radius:9999px;background:#fb923c;border:3px solid #1c1917;box-shadow:0 3px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:18px;">🐾</div>`,
          iconSize: [0, 0],
        }),
      }).addTo(map);
    }
  }, [lat, lng]);

  function handleLocateMe() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Math.round(pos.coords.latitude * 100000) / 100000;
        const nextLng = Math.round(pos.coords.longitude * 100000) / 100000;
        onChange({ lat: nextLat, lng: nextLng });
        mapRef.current?.flyTo([nextLat, nextLng], 15, { duration: 0.5 });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: false, timeout: 7000 }
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-black text-stone-800 flex items-center gap-1">
          🗺️ 點一下地圖標記「平常出沒生活圈」
        </span>
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          className="text-[11px] font-black bg-amber-200 text-stone-950 border border-stone-900 px-2 py-0.5 rounded-lg inline-flex items-center gap-1"
        >
          <Crosshair className="w-3 h-3" />
          {locating ? "定位中…" : "抓我附近"}
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden border-2 border-stone-900 bg-[#f5efe6]">
        <div ref={containerRef} className="w-full h-48 z-0" />
        <div className="absolute bottom-2 left-2 right-2 z-[400] bg-white/95 border border-stone-300 rounded-xl px-2.5 py-1 text-[10px] font-bold text-stone-700 flex items-center gap-1 pointer-events-none">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>
            {lat && lng
              ? "✅ 已標記！儲存時系統會自動偏移 ~200m，只顯示 300m 生活圈，絕不露門牌"
              : "請點一下附近公園或大路口即可（可不選，系統會自動用行政區中心）"}
          </span>
        </div>
      </div>
    </div>
  );
}
