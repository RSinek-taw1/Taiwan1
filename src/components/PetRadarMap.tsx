"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair, ShieldCheck, X, MapPin, Navigation } from "lucide-react";
import { getAreaCenter } from "@/lib/geoPrivacy";

export interface RadarPin {
  id: string;
  kind: "SOS" | "CARE" | "PET";
  title: string;
  subtitle: string;
  city: string;
  district: string;
  neighborhood: string;
  lat: number;
  lng: number;
  avatarUrl: string;
  ownerName: string;
  isVerifiedKeeper?: boolean;
  hasHomeCamera?: boolean;
  href?: string;
}

interface PetRadarMapProps {
  pins: RadarPin[];
  selectedCity?: string;
  selectedDistrict?: string;
  userCoords?: { lat: number; lng: number } | null;
  onRequestLocate?: () => void;
  onSelectCarePin?: (careId: string) => void;
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildAvatarPinHtml(pin: RadarPin, isSelected: boolean) {
  const ringColor =
    pin.kind === "SOS"
      ? "#e11d48"
      : pin.kind === "CARE"
      ? "#f97316"
      : "#10b981";
  const badgeText =
    pin.kind === "SOS" ? "!" : pin.kind === "CARE" ? "🤝" : "🐾";
  const badgeBg =
    pin.kind === "SOS"
      ? "#e11d48"
      : pin.kind === "CARE"
      ? "#f59e0b"
      : "#059669";
  const size = isSelected ? 54 : 46;

  const avatarContent = pin.avatarUrl
    ? `<img src="${escapeHtml(pin.avatarUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:9999px;" />`
    : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:22px;background:#fef3c7;border-radius:9999px;">🐶</div>`;

  return `
    <div style="position:relative;width:${size}px;height:${size}px;transform:translate(-50%,-50%);transition:transform .15s ease;">
      ${
        pin.kind === "SOS"
          ? `<div style="position:absolute;inset:-6px;border-radius:9999px;background:rgba(225,29,72,0.28);animation:ping 1.4s cubic-bezier(0,0,0.2,1) infinite;"></div>`
          : ""
      }
      <div style="position:relative;width:100%;height:100%;border-radius:9999px;border:3.5px solid ${ringColor};background:#fff;box-shadow:0 4px 10px rgba(28,25,23,0.32);overflow:hidden;padding:2px;">
        ${avatarContent}
      </div>
      <div style="position:absolute;top:-6px;right:-4px;min-width:20px;height:20px;padding:0 4px;border-radius:9999px;background:${badgeBg};color:#fff;border:2px solid #1c1917;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px rgba(0,0,0,0.25);">
        ${badgeText}
      </div>
      <div style="position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${ringColor};"></div>
    </div>
  `;
}

function buildClusterHtml(count: number, hasSos: boolean) {
  const bg = hasSos ? "#e11d48" : "#15803d";
  return `
    <div style="transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:4px;background:${bg};color:#fff;border:2.5px solid #1c1917;border-radius:9999px;padding:5px 10px;font-size:12px;font-weight:900;box-shadow:0 4px 0 #1c1917;white-space:nowrap;">
      <span>${hasSos ? "🚨" : "🐾"}</span>
      <span>${count}</span>
    </div>
  `;
}

export function PetRadarMap({
  pins,
  selectedCity = "全台灣",
  selectedDistrict = "全區",
  userCoords = null,
  onRequestLocate,
  onSelectCarePin,
}: PetRadarMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const haloLayerRef = useRef<L.Circle | null>(null);

  const [filter, setFilter] = useState<"ALL" | "SOS" | "CARE" | "PET">("ALL");
  const [selectedPin, setSelectedPin] = useState<RadarPin | null>(null);
  const [zoomLevel, setZoomLevel] = useState(14);

  const filteredPins = useMemo(() => {
    if (filter === "ALL") return pins;
    return pins.filter((p) => p.kind === filter);
  }, [pins, filter]);

  // 初始化 Leaflet 地圖（溫暖淡米色 Carto Voyager 圖磚）
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter = userCoords
      ? [userCoords.lat, userCoords.lng]
      : selectedCity !== "全台灣"
      ? (() => {
          const c = getAreaCenter(
            selectedCity,
            selectedDistrict !== "全區" ? selectedDistrict : undefined
          );
          return [c.lat, c.lng];
        })()
      : [25.033, 121.5434]; // 台北大安區

    const map = L.map(containerRef.current, {
      center: initialCenter as [number, number],
      zoom: userCoords ? 15 : selectedCity !== "全台灣" ? 13 : 13,
      zoomControl: false,
      attributionControl: false,
    });

    // 使用台灣國土測繪中心 NLSC 臺灣通用電子地圖（完全免費免 API Key、繁體中文路名最清晰）
    L.tileLayer(
      "https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}",
      {
        maxZoom: 18,
        minZoom: 7,
      }
    ).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    map.on("zoomend", () => {
      setZoomLevel(map.getZoom());
    });

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      haloLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 當使用者切換縣市／行政區或按下定位時平滑移動鏡頭
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (userCoords) {
      map.flyTo([userCoords.lat, userCoords.lng], 15, { duration: 0.6 });
      return;
    }
    if (selectedCity && selectedCity !== "全台灣") {
      const c = getAreaCenter(
        selectedCity,
        selectedDistrict !== "全區" ? selectedDistrict : undefined
      );
      map.flyTo([c.lat, c.lng], selectedDistrict !== "全區" ? 14 : 12, {
        duration: 0.6,
      });
    }
  }, [selectedCity, selectedDistrict, userCoords]);

  // 繪製標記（含輕量級防 lag 聚合 + 300m 隱私光圈）
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 若使用者有 GPS 定位，畫出藍色定位圓點（跟參考圖一樣！）
    if (userCoords) {
      const meIcon = L.divIcon({
        className: "",
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:#1d4ed8;border:4px solid #fff;box-shadow:0 0 0 3px rgba(29,78,216,0.35);transform:translate(-50%,-50%);"></div>`,
        iconSize: [0, 0],
      });
      L.marker([userCoords.lat, userCoords.lng], {
        icon: meIcon,
        interactive: false,
      }).addTo(group);
    }

    // 輕量格網聚合：當縮放層級 <= 12 且點位靠近時自動收合成可愛泡泡，完全不卡頓
    const shouldCluster = zoomLevel <= 12 && filteredPins.length > 6;
    if (shouldCluster) {
      const cellSize = zoomLevel <= 9 ? 0.35 : zoomLevel <= 11 ? 0.12 : 0.04;
      const buckets = new Map<string, RadarPin[]>();
      for (const pin of filteredPins) {
        const key = `${Math.floor(pin.lat / cellSize)}:${Math.floor(
          pin.lng / cellSize
        )}`;
        const arr = buckets.get(key) || [];
        arr.push(pin);
        buckets.set(key, arr);
      }

      buckets.forEach((bucket) => {
        if (bucket.length === 1) {
          const pin = bucket[0];
          const marker = L.marker([pin.lat, pin.lng], {
            icon: L.divIcon({
              className: "",
              html: buildAvatarPinHtml(pin, selectedPin?.id === pin.id),
              iconSize: [0, 0],
            }),
          });
          marker.on("click", () => {
            setSelectedPin(pin);
            map.flyTo([pin.lat, pin.lng], Math.max(map.getZoom(), 15), {
              duration: 0.45,
            });
          });
          marker.addTo(group);
        } else {
          const avgLat =
            bucket.reduce((sum, p) => sum + p.lat, 0) / bucket.length;
          const avgLng =
            bucket.reduce((sum, p) => sum + p.lng, 0) / bucket.length;
          const hasSos = bucket.some((p) => p.kind === "SOS");
          const clusterMarker = L.marker([avgLat, avgLng], {
            icon: L.divIcon({
              className: "",
              html: buildClusterHtml(bucket.length, hasSos),
              iconSize: [0, 0],
            }),
          });
          clusterMarker.on("click", () => {
            map.flyTo([avgLat, avgLng], Math.min(16, map.getZoom() + 2), {
              duration: 0.45,
            });
          });
          clusterMarker.addTo(group);
        }
      });
    } else {
      // 展開狀態：顯示所有可愛毛孩圓形頭像 + 半透明 300m 生活圈光圈
      for (const pin of filteredPins) {
        const isSel = selectedPin?.id === pin.id;
        // 每個點先畫淡色 300m 隱私生活圈提示
        L.circle([pin.lat, pin.lng], {
          radius: 300,
          color:
            pin.kind === "SOS"
              ? "#e11d48"
              : pin.kind === "CARE"
              ? "#f97316"
              : "#10b981",
          weight: isSel ? 2.5 : 1,
          opacity: isSel ? 0.85 : 0.3,
          fillColor:
            pin.kind === "SOS"
              ? "#fda4af"
              : pin.kind === "CARE"
              ? "#fdba74"
              : "#6ee7b7",
          fillOpacity: isSel ? 0.28 : 0.1,
          interactive: false,
        }).addTo(group);

        const marker = L.marker([pin.lat, pin.lng], {
          icon: L.divIcon({
            className: "",
            html: buildAvatarPinHtml(pin, isSel),
            iconSize: [0, 0],
          }),
          zIndexOffset: isSel ? 1000 : pin.kind === "SOS" ? 500 : 100,
        });

        marker.on("click", () => {
          setSelectedPin(pin);
          map.flyTo([pin.lat, pin.lng], Math.max(map.getZoom(), 15), {
            duration: 0.4,
          });
        });
        marker.addTo(group);
      }
    }
  }, [filteredPins, zoomLevel, selectedPin, userCoords]);

  const counts = useMemo(
    () => ({
      all: pins.length,
      sos: pins.filter((p) => p.kind === "SOS").length,
      care: pins.filter((p) => p.kind === "CARE").length,
      pet: pins.filter((p) => p.kind === "PET").length,
    }),
    [pins]
  );

  return (
    <div className="space-y-2.5">
      {/* 雷達圖層篩選列 */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: "ALL", label: `🐾 全部 (${counts.all})`, activeBg: "bg-stone-900 text-amber-300" },
            { id: "CARE", label: `🤝 找幫顧 (${counts.care})`, activeBg: "bg-orange-400 text-stone-950" },
            { id: "SOS", label: `🚨 緊急SOS (${counts.sos})`, activeBg: "bg-rose-600 text-white" },
            { id: "PET", label: `🐶 鄰居毛孩 (${counts.pet})`, activeBg: "bg-emerald-300 text-stone-950" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setFilter(tab.id);
              setSelectedPin(null);
            }}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-black border-2 border-stone-900 shrink-0 transition ${
              filter === tab.id ? tab.activeBg : "bg-white text-stone-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 地圖畫布本體 */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] bg-[#f5efe6]">
        <div ref={containerRef} className="w-full h-[360px] z-0" />

        {/* 左上角隱私保護說明徽章 */}
        <div className="absolute top-2.5 left-2.5 z-[400] bg-white/95 backdrop-blur-xs border-2 border-stone-900 rounded-xl px-2.5 py-1 text-[10px] font-black text-stone-900 shadow-sm flex items-center gap-1 pointer-events-none">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>僅顯示 300m 生活圈，絕不露門牌</span>
        </div>

        {/* 右下角定位按鈕（跟參考圖一樣！） */}
        <button
          type="button"
          onClick={() => {
            if (onRequestLocate) onRequestLocate();
            if (userCoords && mapRef.current) {
              mapRef.current.flyTo([userCoords.lat, userCoords.lng], 15, {
                duration: 0.5,
              });
            }
          }}
          title="定位我目前附近"
          className="absolute bottom-3 right-3 z-[400] w-11 h-11 rounded-full bg-white border-2 border-stone-900 shadow-[0_3px_0_0_#1c1917] flex items-center justify-center text-stone-900 hover:bg-amber-100 active:translate-y-0.5"
        >
          <Crosshair className="w-5 h-5" />
        </button>

        {/* 點選毛孩大頭針後浮出的詳細小卡 */}
        {selectedPin && (
          <div className="absolute bottom-3 left-3 right-16 z-[410] bg-white rounded-2xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-3 space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex items-start gap-2.5">
              <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-stone-900 shrink-0 bg-amber-100 flex items-center justify-center text-xl">
                {selectedPin.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedPin.avatarUrl}
                    alt={selectedPin.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  "🐶"
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 flex-wrap">
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                      selectedPin.kind === "SOS"
                        ? "bg-rose-600 text-white"
                        : selectedPin.kind === "CARE"
                        ? "bg-orange-300 text-stone-950"
                        : "bg-emerald-200 text-stone-950"
                    }`}
                  >
                    {selectedPin.kind === "SOS"
                      ? "🚨 緊急 SOS"
                      : selectedPin.kind === "CARE"
                      ? "🤝 徵求幫顧"
                      : "🐶 常駐毛孩"}
                  </span>
                  <span className="text-[11px] font-black text-stone-600 inline-flex items-center gap-0.5 truncate">
                    <MapPin className="w-3 h-3 text-orange-600 shrink-0" />
                    {selectedPin.city}
                    {selectedPin.district}
                    {selectedPin.neighborhood ? `・${selectedPin.neighborhood}` : ""}
                  </span>
                </div>
                <h4 className="text-sm font-black text-stone-950 truncate mt-0.5">
                  {selectedPin.title}
                </h4>
                <p className="text-[11px] font-bold text-stone-600 line-clamp-1">
                  {selectedPin.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPin(null)}
                className="p-1 text-stone-400 hover:text-stone-900 shrink-0"
                aria-label="關閉卡片"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100">
              <span className="text-[10px] font-bold text-stone-500 truncate">
                飼主：{selectedPin.ownerName}
                {selectedPin.isVerifiedKeeper ? " 🏅" : ""} · 300m 模糊生活圈
              </span>
              {selectedPin.kind === "PET" ? (
                <Link
                  href="/pets"
                  className="btn-3d-sm bg-emerald-300 text-stone-950 px-2.5 py-1 rounded-xl text-[11px] font-black shrink-0 inline-flex items-center gap-1"
                >
                  <Navigation className="w-3 h-3" />
                  看毛孩日記
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (onSelectCarePin) onSelectCarePin(selectedPin.id);
                    setSelectedPin(null);
                  }}
                  className={`btn-3d-sm px-2.5 py-1 rounded-xl text-[11px] font-black shrink-0 ${
                    selectedPin.kind === "SOS"
                      ? "bg-rose-600 text-white"
                      : "bg-orange-400 text-stone-950"
                  }`}
                >
                  {selectedPin.kind === "SOS" ? "立即協尋 →" : "前往查看 →"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 圖例說明 */}
      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-bold text-stone-500 px-1">
        <span>點擊地圖上毛孩大頭針可查看 300m 活動範圍</span>
        <span>🟢 鄰居毛孩 · 🟠 互助需求 · 🔴 緊急 SOS</span>
      </div>
    </div>
  );
}
