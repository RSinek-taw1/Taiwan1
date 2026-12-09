"use client";

import { Globe, MapPin, Navigation, RotateCcw } from "lucide-react";

interface TaiwanVectorMapProps {
  selectedCity: string;
  cityCounts: Record<string, number>;
  onSelectCity: (city: string) => void;
  onSelectOnline?: () => void;
  hasGps?: boolean;
  locating?: boolean;
  gpsError?: string;
  onRequestLocation?: () => void;
}

interface MapRegionNode {
  city: string;
  short: string;
  x: number;
  y: number;
  region: "north" | "central" | "south" | "east" | "island";
}

const MAP_NODES: MapRegionNode[] = [
  // Offshore Islands
  { city: "連江縣", short: "馬祖", x: 54, y: 54, region: "island" },
  { city: "金門縣", short: "金門", x: 46, y: 126, region: "island" },
  { city: "澎湖縣", short: "澎湖", x: 52, y: 248, region: "island" },

  // North
  { city: "基隆市", short: "基隆", x: 248, y: 52, region: "north" },
  { city: "台北市", short: "台北", x: 214, y: 66, region: "north" },
  { city: "新北市", short: "新北", x: 236, y: 92, region: "north" },
  { city: "桃園市", short: "桃園", x: 184, y: 92, region: "north" },
  { city: "新竹市", short: "竹市", x: 156, y: 118, region: "north" },
  { city: "新竹縣", short: "竹縣", x: 194, y: 124, region: "north" },
  { city: "宜蘭縣", short: "宜蘭", x: 246, y: 132, region: "east" },

  // Central
  { city: "苗栗縣", short: "苗栗", x: 162, y: 154, region: "central" },
  { city: "台中市", short: "台中", x: 154, y: 190, region: "central" },
  { city: "彰化縣", short: "彰化", x: 124, y: 216, region: "central" },
  { city: "南投縣", short: "南投", x: 176, y: 224, region: "central" },
  { city: "雲林縣", short: "雲林", x: 120, y: 248, region: "central" },

  // South
  { city: "嘉義市", short: "嘉市", x: 146, y: 272, region: "south" },
  { city: "嘉義縣", short: "嘉縣", x: 114, y: 280, region: "south" },
  { city: "台南市", short: "台南", x: 122, y: 314, region: "south" },
  { city: "高雄市", short: "高雄", x: 146, y: 348, region: "south" },
  { city: "屏東縣", short: "屏東", x: 170, y: 386, region: "south" },

  // East
  { city: "花蓮縣", short: "花蓮", x: 226, y: 214, region: "east" },
  { city: "台東縣", short: "台東", x: 204, y: 316, region: "east" },
];

const REGION_FILL: Record<MapRegionNode["region"], { idle: string; text: string }> = {
  north: { idle: "#ffedd5", text: "#9a3412" },
  central: { idle: "#fef3c7", text: "#92400e" },
  south: { idle: "#ffe4e6", text: "#9f1239" },
  east: { idle: "#d1fae5", text: "#065f46" },
  island: { idle: "#e0f2fe", text: "#075985" },
};

export function TaiwanVectorMap({
  selectedCity,
  cityCounts,
  onSelectCity,
  onSelectOnline,
  hasGps = false,
  locating = false,
  gpsError = "",
  onRequestLocation,
}: TaiwanVectorMapProps) {
  const onlineCount = cityCounts["線上"] || 0;

  return (
    <div className="p-4 rounded-3xl bg-white border-2 border-stone-900 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-black text-stone-900 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-orange-600" />
            全台灣互動地圖快選
          </h3>
          <p className="text-[11px] text-stone-600 font-medium">點擊縣市看線下實體揪團，橘點代表目前有團</p>
        </div>

        {selectedCity !== "all" && (
          <button
            type="button"
            onClick={() => onSelectCity("all")}
            className="btn-3d-sm px-3 py-1.5 rounded-xl bg-stone-100 text-stone-900 text-xs font-black flex items-center gap-1 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            看全台灣
          </button>
        )}
      </div>

      {/* HUGE "我要找線上揪團" 3D Button */}
      <button
        type="button"
        onClick={() => {
          if (onSelectOnline) {
            onSelectOnline();
          } else {
            onSelectCity("線上");
          }
        }}
        className="btn-3d w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-black text-sm flex items-center justify-center gap-2"
      >
        <Globe className="w-5 h-5 shrink-0" />
        <span>🌐 我要找線上揪團（目前 {onlineCount} 團）</span>
      </button>

      {/* Interactive SVG Map with HUGE "離我最近" 3D Button at the top blank area */}
      <div className="relative w-full bg-gradient-to-b from-sky-100/80 via-cyan-50/40 to-sky-100/70 rounded-2xl border-2 border-sky-300 overflow-hidden p-3 space-y-2">
        {onRequestLocation && (
          <div className="space-y-1">
            <button
              type="button"
              onClick={onRequestLocation}
              disabled={locating}
              className={`btn-3d w-full py-3.5 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 ${
                hasGps
                  ? "bg-emerald-500 text-white"
                  : "bg-gradient-to-r from-orange-500 to-amber-500 text-white"
              }`}
            >
              <Navigation className="w-5 h-5 shrink-0 fill-white" />
              <span>
                {locating
                  ? "正在抓取手機定位中..."
                  : hasGps
                  ? "✅ 已開啟定位・離我最近排序中（點我更新）"
                  : "📍 懶得選縣市？直接點我「離我最近」！"}
              </span>
            </button>
            {gpsError && (
              <p className="text-[11px] text-rose-700 font-black text-center">{gpsError}</p>
            )}
          </div>
        )}

        <svg
          viewBox="0 0 310 430"
          className="w-full max-w-[330px] mx-auto h-auto select-none"
          role="img"
          aria-label="全台灣縣市互動向量地圖"
        >
          <circle
            cx="170"
            cy="220"
            r="155"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1.2"
            strokeDasharray="4 6"
            opacity="0.6"
          />

          {/* Taiwan Main Island Silhouette */}
          <path
            d="M 220 42
               C 242 40, 260 52, 264 72
               C 268 92, 258 114, 256 138
               C 254 166, 248 200, 240 236
               C 232 272, 224 304, 212 336
               C 200 368, 186 402, 174 412
               C 164 418, 156 402, 146 382
               C 134 360, 114 334, 104 306
               C 94 278, 96 244, 106 212
               C 116 180, 132 146, 150 116
               C 168 86, 194 46, 220 42 Z"
            fill="#fff7ed"
            stroke="#fb923c"
            strokeWidth="2.5"
            className="drop-shadow-xs"
          />

          {/* Offshore Island Boxes */}
          <rect x="20" y="28" width="68" height="44" rx="10" fill="#ffffff" fillOpacity="0.75" stroke="#7dd3fc" strokeDasharray="3 3" />
          <rect x="14" y="100" width="66" height="44" rx="10" fill="#ffffff" fillOpacity="0.75" stroke="#7dd3fc" strokeDasharray="3 3" />
          <rect x="18" y="222" width="68" height="44" rx="10" fill="#ffffff" fillOpacity="0.75" stroke="#7dd3fc" strokeDasharray="3 3" />

          {/* Clickable City Pills with 3D-like hard shadow */}
          {MAP_NODES.map((node) => {
            const count = cityCounts[node.city] || 0;
            const isSelected = selectedCity === node.city;
            const colors = REGION_FILL[node.region];

            return (
              <g
                key={node.city}
                onClick={() => onSelectCity(isSelected ? "all" : node.city)}
                className="cursor-pointer"
              >
                {/* 3D offset shadow */}
                <rect
                  x={node.x - 21}
                  y={node.y - 10}
                  width="42"
                  height="24"
                  rx="12"
                  fill="#1c1917"
                  opacity={isSelected ? 0.9 : 0.3}
                />
                <rect
                  x={node.x - 21}
                  y={node.y - 12}
                  width="42"
                  height="24"
                  rx="12"
                  fill={isSelected ? "#ea580c" : count > 0 ? "#ffffff" : colors.idle}
                  stroke="#1c1917"
                  strokeWidth={isSelected ? 2 : 1.3}
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="900"
                  fill={isSelected ? "#ffffff" : colors.text}
                >
                  {node.short}
                </text>
                {count > 0 && (
                  <g>
                    <circle
                      cx={node.x + 18}
                      cy={node.y - 10}
                      r="8"
                      fill={isSelected ? "#1c1917" : "#f97316"}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={node.x + 18}
                      y={node.y - 7}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="900"
                      fill="#ffffff"
                    >
                      {count > 9 ? "9+" : count}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
