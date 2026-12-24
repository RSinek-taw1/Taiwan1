"use client";

import type { RoomId } from "@/components/PetStationFloorplan";

interface RoomIllustrationProps {
  roomId: RoomId;
  compact?: boolean;
}

/**
 * 9 間娃娃屋隔間專屬「統一繪本風」立體小場景 SVG
 * 統一線條色 #4A3222、柔粉暖色地毯、圓潤可愛毛孩角色與房間陳設，零外部圖片延遲。
 */
export function RoomIllustration({
  roomId,
  compact = false,
}: RoomIllustrationProps) {
  const sizeClass = compact ? "w-14 h-12" : "w-[74px] h-[60px]";

  return (
    <svg
      viewBox="0 0 120 96"
      className={`${sizeClass} drop-shadow-[0_2px_2px_rgba(74,50,34,0.16)] group-hover:scale-105 transition-transform duration-200 overflow-visible`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {roomId === "SOS" && (
        <g>
          {/* 粉紅圓地毯 */}
          <ellipse cx="60" cy="78" rx="46" ry="12" fill="#FBCAD1" stroke="#E88F9C" strokeWidth="2" />
          {/* 急救箱（左） */}
          <rect x="14" y="54" width="24" height="19" rx="5" fill="#FFFFFF" stroke="#4A3222" strokeWidth="2.5" />
          <path d="M22 54V50C22 48.5 23.2 47.5 24.5 47.5H27.5C28.8 47.5 30 48.5 30 50V54" stroke="#4A3222" strokeWidth="2.5" />
          <path d="M26 59V68M21.5 63.5H30.5" stroke="#E03131" strokeWidth="3" strokeLinecap="round" />
          {/* 閃亮紅警示燈（右上小桌） */}
          <rect x="82" y="58" width="24" height="15" rx="4" fill="#D9A87E" stroke="#4A3222" strokeWidth="2.5" />
          <path d="M88 58C88 51 99 51 99 58" fill="#FF4D5E" stroke="#4A3222" strokeWidth="2.5" />
          <path d="M93.5 44V47M84 47L86.5 49.5M103 47L100.5 49.5" stroke="#E03131" strokeWidth="2.2" strokeLinecap="round" />
          {/* 勇敢救援小狗（穿紅背心） */}
          <ellipse cx="58" cy="65" rx="16" ry="13" fill="#E63946" stroke="#4A3222" strokeWidth="2.5" />
          <path d="M51 64H65" stroke="#FFE066" strokeWidth="3" strokeLinecap="round" />
          {/* 小狗頭 */}
          <circle cx="58" cy="43" r="16" fill="#F4C089" stroke="#4A3222" strokeWidth="2.5" />
          {/* 垂耳 */}
          <ellipse cx="42" cy="44" rx="5.5" ry="10" transform="rotate(14 42 44)" fill="#C98A54" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="74" cy="44" rx="5.5" ry="10" transform="rotate(-14 74 44)" fill="#C98A54" stroke="#4A3222" strokeWidth="2.5" />
          {/* 表情 */}
          <circle cx="52.5" cy="42" r="2.2" fill="#2D1E14" />
          <circle cx="63.5" cy="42" r="2.2" fill="#2D1E14" />
          <ellipse cx="58" cy="46.5" rx="3" ry="2.2" fill="#4A3222" />
          <path d="M54.5 50C56 52 60 52 61.5 50" stroke="#4A3222" strokeWidth="2" strokeLinecap="round" />
          <circle cx="48" cy="47" r="2.6" fill="#FF9AA2" opacity="0.7" />
          <circle cx="68" cy="47" r="2.6" fill="#FF9AA2" opacity="0.7" />
        </g>
      )}

      {roomId === "CARE" && (
        <g>
          {/* 暖杏地毯 */}
          <ellipse cx="60" cy="78" rx="46" ry="12" fill="#FDE0B6" stroke="#E8AE68" strokeWidth="2" />
          {/* 監視器小架（右上） */}
          <rect x="84" y="22" width="22" height="5" rx="2.5" fill="#C68B59" stroke="#4A3222" strokeWidth="2" />
          <circle cx="95" cy="17" r="6" fill="#FFFFFF" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="95" cy="17" r="2.5" fill="#2B6CB0" />
          <circle cx="98.5" cy="14" r="1.2" fill="#2F9E44" />
          {/* 狗狗飼料碗（左） */}
          <path d="M16 68L20 58H38L42 68C42 71 36 73 29 73C22 73 16 71 16 68Z" fill="#FF8C42" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="29" cy="58" rx="9" ry="3.2" fill="#8D5524" stroke="#4A3222" strokeWidth="2" />
          {/* 牽繩掛鉤（右） */}
          <circle cx="96" cy="56" r="10" fill="none" stroke="#E8590C" strokeWidth="3.5" />
          <rect x="92" y="42" width="8" height="8" rx="3" fill="#FFD166" stroke="#4A3222" strokeWidth="2" />
          {/* 開心柯基狗狗 */}
          <ellipse cx="61" cy="64" rx="16" ry="12" fill="#F29F4B" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="61" cy="67" rx="9" ry="7" fill="#FFFDF7" />
          {/* 大立耳 */}
          <path d="M46 37L40 20L54 30Z" fill="#F29F4B" stroke="#4A3222" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M76 37L82 20L68 30Z" fill="#F29F4B" stroke="#4A3222" strokeWidth="2.5" strokeLinejoin="round" />
          {/* 柯基頭 */}
          <circle cx="61" cy="43" r="15.5" fill="#F29F4B" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="61" cy="48.5" rx="10" ry="7.5" fill="#FFFDF7" />
          <circle cx="55.5" cy="42" r="2.2" fill="#2D1E14" />
          <circle cx="66.5" cy="42" r="2.2" fill="#2D1E14" />
          <ellipse cx="61" cy="46.5" rx="2.8" ry="2" fill="#4A3222" />
          <path d="M58 50.5C59.5 52.5 62.5 52.5 64 50.5" stroke="#4A3222" strokeWidth="2" strokeLinecap="round" />
          <circle cx="51" cy="47.5" r="2.6" fill="#FF9AA2" opacity="0.7" />
          <circle cx="71" cy="47.5" r="2.6" fill="#FF9AA2" opacity="0.7" />
        </g>
      )}

      {roomId === "RADAR" && (
        <g>
          {/* 薄荷綠地毯 */}
          <ellipse cx="60" cy="78" rx="46" ry="12" fill="#BCEFD9" stroke="#64C49B" strokeWidth="2" />
          {/* 迷你社區地圖桌 */}
          <rect x="20" y="53" width="80" height="24" rx="8" fill="#FFFDF7" stroke="#4A3222" strokeWidth="2.5" />
          {/* 地圖綠地與街道 */}
          <path d="M26 65C40 58 55 72 72 62C82 57 90 62 94 65" stroke="#74C69D" strokeWidth="5" strokeLinecap="round" />
          <circle cx="34" cy="60" r="5" fill="#52B788" stroke="#4A3222" strokeWidth="1.8" />
          <circle cx="84" cy="60" r="4.5" fill="#52B788" stroke="#4A3222" strokeWidth="1.8" />
          {/* 定位圖釘 */}
          <path d="M35 47C35 42 42 42 42 47C42 51 38.5 54 38.5 54C38.5 54 35 51 35 47Z" fill="#FF595E" stroke="#4A3222" strokeWidth="2" />
          <path d="M80 46C80 41 87 41 87 46C87 50 83.5 53 83.5 53C83.5 53 80 50 80 46Z" fill="#2B8A3E" stroke="#4A3222" strokeWidth="2" />
          {/* 好奇柴犬探頭看地圖 */}
          <path d="M48 31L45 18L56 26Z" fill="#E69B49" stroke="#4A3222" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M72 31L75 18L64 26Z" fill="#E69B49" stroke="#4A3222" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="60" cy="39" r="15" fill="#E69B49" stroke="#4A3222" strokeWidth="2.5" />
          <path d="M47 42C47 37 54 38 60 40C66 38 73 37 73 42C73 49 67 53 60 53C53 53 47 49 47 42Z" fill="#FFF8EB" />
          <circle cx="54.5" cy="38.5" r="2.1" fill="#2D1E14" />
          <circle cx="65.5" cy="38.5" r="2.1" fill="#2D1E14" />
          <ellipse cx="60" cy="42.5" rx="2.7" ry="2" fill="#4A3222" />
          <path d="M57 46.5C58.5 48 61.5 48 63 46.5" stroke="#4A3222" strokeWidth="2" strokeLinecap="round" />
          {/* 雷達小波紋 */}
          <circle cx="60" cy="65" r="7" stroke="#2B8A3E" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="60" cy="65" r="2.5" fill="#2B8A3E" />
        </g>
      )}

      {roomId === "PETS" && (
        <g>
          {/* 奶油黃地毯 */}
          <ellipse cx="60" cy="78" rx="46" ry="12" fill="#FCE8A6" stroke="#E0B84C" strokeWidth="2" />
          {/* 復古相機（左） */}
          <rect x="14" y="47" width="26" height="20" rx="5" fill="#4A3222" stroke="#2D1E14" strokeWidth="2" />
          <rect x="21" y="42" width="12" height="5" rx="2" fill="#E6B800" stroke="#4A3222" strokeWidth="2" />
          <circle cx="27" cy="57" r="6.5" fill="#FFFDF7" stroke="#4A3222" strokeWidth="2" />
          <circle cx="27" cy="57" r="3.5" fill="#4C6EF5" />
          {/* 小盆栽（右） */}
          <rect x="86" y="59" width="16" height="14" rx="3" fill="#D97757" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="94" cy="52" r="7" fill="#52B788" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="89" cy="47" r="4.5" fill="#74C69D" stroke="#4A3222" strokeWidth="2" />
          {/* 蓬鬆貴賓小狗擺 Pose */}
          <ellipse cx="60" cy="65" rx="15" ry="11" fill="#FFF3D6" stroke="#4A3222" strokeWidth="2.5" />
          {/* 捲捲頭毛 */}
          <circle cx="52" cy="30" r="7" fill="#FFF3D6" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="60" cy="27" r="7.5" fill="#FFF3D6" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="68" cy="30" r="7" fill="#FFF3D6" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="44" cy="43" r="6.5" fill="#F2D7A0" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="76" cy="43" r="6.5" fill="#F2D7A0" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="60" cy="43" r="14.5" fill="#FFF8E7" stroke="#4A3222" strokeWidth="2.5" />
          <circle cx="55" cy="42" r="2.2" fill="#2D1E14" />
          <circle cx="65" cy="42" r="2.2" fill="#2D1E14" />
          <ellipse cx="60" cy="46" rx="2.6" ry="1.9" fill="#4A3222" />
          <path d="M57 49.5C58.5 51.5 61.5 51.5 63 49.5" stroke="#4A3222" strokeWidth="2" strokeLinecap="round" />
          <circle cx="50.5" cy="46.5" r="2.5" fill="#FF9AA2" opacity="0.7" />
          <circle cx="69.5" cy="46.5" r="2.5" fill="#FF9AA2" opacity="0.7" />
          {/* 閃亮星星 */}
          <path d="M84 26L86 30L90 31L86 33L84 37L82 33L78 31L82 30Z" fill="#FFD43B" stroke="#4A3222" strokeWidth="1.5" />
        </g>
      )}

      {roomId === "VETS" && (
        <g>
          {/* 天空藍地毯 */}
          <ellipse cx="60" cy="78" rx="46" ry="12" fill="#C4E2FC" stroke="#76B4EC" strokeWidth="2" />
          {/* 營養罐頭堆（右） */}
          <rect x="82" y="58" width="18" height="15" rx="3" fill="#FF922B" stroke="#4A3222" strokeWidth="2.2" />
          <rect x="85" y="45" width="15" height="13" rx="3" fill="#51CF66" stroke="#4A3222" strokeWidth="2.2" />
          {/* 小病歷板（左） */}
          <rect x="16" y="46" width="20" height="25" rx="4" fill="#FFFFFF" stroke="#4A3222" strokeWidth="2.2" />
          <path d="M21 54H31M21 60H31M21 66H27" stroke="#74C0FC" strokeWidth="2.2" strokeLinecap="round" />
          {/* 溫柔狗狗醫師（白袍＋聽診器） */}
          <ellipse cx="58" cy="65" rx="16" ry="12" fill="#FFFFFF" stroke="#4A3222" strokeWidth="2.5" />
          <path d="M52 57C52 65 64 65 64 57" stroke="#2B6CB0" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="58" cy="67" r="3" fill="#74C0FC" stroke="#4A3222" strokeWidth="1.8" />
          {/* 醫師帽 */}
          <rect x="49" y="19" width="18" height="10" rx="3" fill="#FFFFFF" stroke="#4A3222" strokeWidth="2.2" />
          <path d="M58 21.5V26.5M55.5 24H60.5" stroke="#E03131" strokeWidth="2.2" strokeLinecap="round" />
          {/* 狗頭 */}
          <circle cx="58" cy="42" r="15" fill="#F3D19C" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="43" cy="44" rx="5" ry="9" transform="rotate(10 43 44)" fill="#D4A36A" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="73" cy="44" rx="5" ry="9" transform="rotate(-10 73 44)" fill="#D4A36A" stroke="#4A3222" strokeWidth="2.5" />
          <circle cx="53" cy="41.5" r="2.1" fill="#2D1E14" />
          <circle cx="63" cy="41.5" r="2.1" fill="#2D1E14" />
          <ellipse cx="58" cy="45.5" rx="2.6" ry="1.9" fill="#4A3222" />
          <path d="M55 49C56.5 51 59.5 51 61 49" stroke="#4A3222" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {roomId === "ADOPT" && (
        <g>
          {/* 嫩綠地毯 */}
          <ellipse cx="60" cy="78" rx="46" ry="12" fill="#C9EFC2" stroke="#7BC870" strokeWidth="2" />
          {/* 溫馨小木屋屋頂背景 */}
          <path d="M22 44L60 18L98 44" stroke="#A66E43" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* 飄浮綠愛心 */}
          <path
            d="M60 35C60 35 51 29 51 24C51 21 53.5 19 56 19C57.8 19 59.3 20.1 60 21.6C60.7 20.1 62.2 19 64 19C66.5 19 69 21 69 24C69 29 60 35 60 35Z"
            fill="#FF6B81"
            stroke="#4A3222"
            strokeWidth="2"
          />
          {/* 軟綿綿寵物窩 */}
          <ellipse cx="60" cy="69" rx="34" ry="13" fill="#FFF3D6" stroke="#4A3222" strokeWidth="2.5" />
          {/* 兩隻依偎的小毛孩 */}
          <circle cx="46" cy="54" r="13" fill="#F4C089" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="34" cy="55" rx="4" ry="7.5" fill="#C98A54" stroke="#4A3222" strokeWidth="2" />
          <circle cx="42.5" cy="53" r="1.9" fill="#2D1E14" />
          <circle cx="49.5" cy="53" r="1.9" fill="#2D1E14" />
          <ellipse cx="46" cy="56.5" rx="2.2" ry="1.6" fill="#4A3222" />

          <circle cx="72" cy="55" r="12.5" fill="#FFFFFF" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="83" cy="56" rx="4" ry="7" fill="#D9B68C" stroke="#4A3222" strokeWidth="2" />
          <circle cx="68.5" cy="54" r="1.9" fill="#2D1E14" />
          <circle cx="75.5" cy="54" r="1.9" fill="#2D1E14" />
          <ellipse cx="72" cy="57.5" rx="2.2" ry="1.6" fill="#4A3222" />
        </g>
      )}

      {roomId === "MERCH" && (
        <g>
          {/* 粉玫地毯 */}
          <ellipse cx="60" cy="78" rx="46" ry="12" fill="#F8C8DE" stroke="#E08AB2" strokeWidth="2" />
          {/* 小義賣店遮陽棚 */}
          <path d="M18 28H102L97 38H23L18 28Z" fill="#FF85A1" stroke="#4A3222" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M34 28V38M51 28V38M69 28V38M86 28V38" stroke="#FFFDF7" strokeWidth="4" />
          {/* 可愛狗狗店員 */}
          <circle cx="60" cy="48" r="13.5" fill="#F7D098" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="46.5" cy="49" rx="4.5" ry="7.5" fill="#D49A5A" stroke="#4A3222" strokeWidth="2.2" />
          <ellipse cx="73.5" cy="49" rx="4.5" ry="7.5" fill="#D49A5A" stroke="#4A3222" strokeWidth="2.2" />
          <circle cx="55.5" cy="47.5" r="2" fill="#2D1E14" />
          <circle cx="64.5" cy="47.5" r="2" fill="#2D1E14" />
          <ellipse cx="60" cy="51" rx="2.3" ry="1.7" fill="#4A3222" />
          {/* 木頭義賣櫃檯 */}
          <rect x="20" y="58" width="80" height="20" rx="5" fill="#E6B88A" stroke="#4A3222" strokeWidth="2.5" />
          {/* 禮物袋與蝴蝶結 */}
          <rect x="28" y="47" width="16" height="15" rx="3" fill="#FFD166" stroke="#4A3222" strokeWidth="2" />
          <path d="M36 47V62M28 54H44" stroke="#E63946" strokeWidth="2.2" />
          <rect x="76" y="48" width="16" height="14" rx="3" fill="#B197FC" stroke="#4A3222" strokeWidth="2" />
          <path d="M84 48V62M76 55H92" stroke="#FFFDF7" strokeWidth="2.2" />
        </g>
      )}

      {roomId === "MEMORIAL" && (
        <g>
          {/* 柔和彩虹拱門 */}
          <path d="M18 66C18 32 102 32 102 66" stroke="#FFADAD" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M24 66C24 39 96 39 96 66" stroke="#FFD6A5" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M30 66C30 46 90 46 90 66" stroke="#BDE0FE" strokeWidth="5.5" strokeLinecap="round" />
          {/* 蓬鬆白雲 */}
          <path
            d="M28 76C22 76 18 72 18 67C18 62.5 21.5 59 26 59C28 53 34 50 40 52C44 48 53 47 59 51C65 47 75 48 79 53C85 52 92 56 93 62C98 63 101 66.5 101 70.5C101 74 97.5 76 93 76H28Z"
            fill="#FFFFFF"
            stroke="#9B89D9"
            strokeWidth="2.2"
          />
          {/* 小天使翅膀 */}
          <ellipse cx="42" cy="54" rx="8" ry="5" transform="rotate(-20 42 54)" fill="#FFFFFF" stroke="#9B89D9" strokeWidth="2" />
          <ellipse cx="78" cy="54" rx="8" ry="5" transform="rotate(20 78 54)" fill="#FFFFFF" stroke="#9B89D9" strokeWidth="2" />
          {/* 光環 */}
          <ellipse cx="60" cy="24" rx="10" ry="3.2" stroke="#FCC419" strokeWidth="2.5" />
          {/* 微笑天使毛孩 */}
          <circle cx="60" cy="46" r="14" fill="#F8D8A8" stroke="#4A3222" strokeWidth="2.3" />
          <ellipse cx="46.5" cy="48" rx="4.5" ry="8" fill="#DFB274" stroke="#4A3222" strokeWidth="2.2" />
          <ellipse cx="73.5" cy="48" rx="4.5" ry="8" fill="#DFB274" stroke="#4A3222" strokeWidth="2.2" />
          {/* 溫柔彎彎笑眼 */}
          <path d="M52.5 45C54 43 56 43 57.5 45" stroke="#4A3222" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M62.5 45C64 43 66 43 67.5 45" stroke="#4A3222" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="60" cy="49" rx="2.4" ry="1.8" fill="#4A3222" />
          {/* 溫暖小蠟燭 */}
          <rect x="89" y="57" width="8" height="14" rx="2" fill="#FFF3BF" stroke="#4A3222" strokeWidth="1.8" />
          <path d="M93 49C95.5 52 95.5 55.5 93 56.5C90.5 55.5 90.5 52 93 49Z" fill="#FF922B" />
        </g>
      )}

      {roomId === "DIRECTOR" && (
        <g>
          {/* 暖奶茶地毯 */}
          <ellipse cx="60" cy="78" rx="46" ry="12" fill="#E6D2B8" stroke="#B89772" strokeWidth="2" />
          {/* 黃金獵犬站長馬吉 */}
          <ellipse cx="60" cy="59" rx="16" ry="12" fill="#F6C87A" stroke="#4A3222" strokeWidth="2.5" />
          <circle cx="60" cy="39" r="15.5" fill="#F9D593" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="44" cy="42" rx="5.5" ry="10" transform="rotate(10 44 42)" fill="#E0A954" stroke="#4A3222" strokeWidth="2.5" />
          <ellipse cx="76" cy="42" rx="5.5" ry="10" transform="rotate(-10 76 42)" fill="#E0A954" stroke="#4A3222" strokeWidth="2.5" />
          <circle cx="54.5" cy="38" r="2.2" fill="#2D1E14" />
          <circle cx="65.5" cy="38" r="2.2" fill="#2D1E14" />
          <ellipse cx="60" cy="42.5" rx="3" ry="2.2" fill="#4A3222" />
          <path d="M56.5 46C58.5 48.5 61.5 48.5 63.5 46" stroke="#4A3222" strokeWidth="2.2" strokeLinecap="round" />
          {/* 站長金牌 */}
          <path d="M54 53L60 58L66 53" stroke="#E03131" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="59" r="4.5" fill="#FFD43B" stroke="#4A3222" strokeWidth="1.8" />
          {/* 站長辦公木桌 */}
          <rect x="20" y="61" width="80" height="17" rx="5" fill="#A6744F" stroke="#4A3222" strokeWidth="2.5" />
          {/* 熱茶杯（左） */}
          <rect x="27" y="51" width="12" height="11" rx="3" fill="#FFFDF7" stroke="#4A3222" strokeWidth="2" />
          <path d="M39 54C42 54 42 59 39 59" stroke="#4A3222" strokeWidth="2" />
          {/* 肉球印章（右） */}
          <circle cx="86" cy="56" r="6" fill="#FFD166" stroke="#4A3222" strokeWidth="2" />
          <circle cx="86" cy="57" r="2.2" fill="#6D4C3D" />
        </g>
      )}
    </svg>
  );
}
