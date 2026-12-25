"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Download,
  Heart,
  BookmarkCheck,
  Copy,
  Check,
  Clock,
  ArrowLeft,
  Lock,
  Globe,
} from "lucide-react";
import {
  BRAND,
  TIME_TRAVEL_OWNER_AGES,
  TIME_TRAVEL_PET_AGES,
  TIME_TRAVEL_SCENES,
  TIME_TRAVEL_STYLES,
} from "@/lib/petConstants";
import { ImageUploader } from "@/components/ImageUploader";
import { SiteFooter } from "@/components/SiteFooter";
import { LoginPromptModal } from "@/components/LoginPromptModal";

interface MyPetLite {
  id: string;
  name: string;
  avatarUrl: string;
  breed: string;
}

interface TimeTravelItem {
  id: string;
  petName: string;
  ownerAgeLabel: string;
  petAgeLabel: string;
  sceneLabel: string;
  styleLabel: string;
  caption: string;
  aiWhisper: string;
  imageUrl: string;
  generationMode: string;
  isPublic: boolean;
  likesCount: number;
  createdAt: string;
  authorName: string;
  isStarter?: boolean;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCircularPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const scale = Math.max((radius * 2) / img.width, (radius * 2) / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#FFFDF7";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#5C3D28";
  ctx.stroke();
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let current = "";
  for (const ch of chars) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/**
 * 拍立得時空明信片合成引擎（Canvas）：
 * 當真 AI 生圖額度暫滿時，即時把「繪本場景＋主人與毛孩雙圓框照片＋時空年齡標籤＋AI 跨時空回信」
 * 合成為一張溫馨高畫質、可下載收藏與上牆的拍立得紀念照！
 */
async function composePolaroidKeepsake(params: {
  sceneBgUrl: string;
  ownerPhoto?: string;
  petPhoto?: string;
  petName: string;
  ownerAgeLabel: string;
  petAgeLabel: string;
  sceneLabel: string;
  caption: string;
  aiWhisper: string;
}): Promise<string> {
  const W = 800;
  const H = 940;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return params.sceneBgUrl;

  // 1. 拍立得暖白外框
  ctx.fillStyle = "#FFFDF7";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#D6C5AE";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  // 2. 上半部繪本時空場景（圓角相框）
  const photoX = 40;
  const photoY = 40;
  const photoW = W - 80;
  const photoH = 560;

  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 28);
  ctx.clip();

  try {
    const bgImg = await loadImageElement(params.sceneBgUrl);
    const scale = Math.max(photoW / bgImg.width, photoH / bgImg.height);
    const dw = bgImg.width * scale;
    const dh = bgImg.height * scale;
    ctx.drawImage(
      bgImg,
      photoX + (photoW - dw) / 2,
      photoY + (photoH - dh) / 2,
      dw,
      dh
    );
  } catch {
    ctx.fillStyle = "#F5E6D3";
    ctx.fillRect(photoX, photoY, photoW, photoH);
  }

  // 柔和夕陽暖光濾鏡
  const grad = ctx.createLinearGradient(0, photoY, 0, photoY + photoH);
  grad.addColorStop(0, "rgba(74, 46, 26, 0.16)");
  grad.addColorStop(0.65, "rgba(255, 226, 173, 0.12)");
  grad.addColorStop(1, "rgba(45, 28, 18, 0.58)");
  ctx.fillStyle = grad;
  ctx.fillRect(photoX, photoY, photoW, photoH);
  ctx.restore();

  // 相框細邊框
  ctx.save();
  drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 28);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#5C3D28";
  ctx.stroke();
  ctx.restore();

  // 3. 頂部時空標籤膠囊
  const badgeText = `🕰️ ${params.ownerAgeLabel}  ×  ${params.petAgeLabel} · ${params.sceneLabel}`;
  ctx.font = '900 22px "Noto Sans TC", sans-serif';
  const badgeW = Math.min(photoW - 40, ctx.measureText(badgeText).width + 44);
  const badgeX = (W - badgeW) / 2;
  const badgeY = photoY + 24;
  ctx.save();
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, 46, 23);
  ctx.fillStyle = "rgba(62, 39, 24, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "#FDE68A";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#FEF3C7";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, W / 2, badgeY + 24);
  ctx.restore();

  // 4. 中央「主人 × 毛孩」雙圓形相框＋金色愛心連線
  const ownerSrc = params.ownerPhoto || BRAND.logoPhoto;
  const petSrc = params.petPhoto || BRAND.directorPhoto;
  try {
    const [ownerImg, petImg] = await Promise.all([
      loadImageElement(ownerSrc),
      loadImageElement(petSrc),
    ]);
    drawCircularPhoto(ctx, ownerImg, 275, 330, 122);
    drawCircularPhoto(ctx, petImg, 525, 330, 122);
  } catch {
    // ignore image load issue
  }

  // 中央愛心徽章
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, 330, 34, 0, Math.PI * 2);
  ctx.fillStyle = "#FB7185";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#FFFDF7";
  ctx.stroke();
  ctx.font = '900 30px "Noto Sans TC", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("💛", W / 2, 332);
  ctx.restore();

  // 5. 相片底部小標（毛孩名與彼此稱呼）
  ctx.save();
  ctx.font = '900 24px "Noto Sans TC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFDF7";
  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 8;
  ctx.fillText(
    `${params.ownerAgeLabel}的我  ＆  ${params.petAgeLabel}的${params.petName}`,
    W / 2,
    photoY + photoH - 36
  );
  ctx.restore();

  // 6. 拍立得下半部：主人留下的話 + AI 跨時空回信
  const captionText =
    params.caption.trim() ||
    "當你在愛寵物的時候，你也回到你小時候最單純的自己，重新把自己愛一遍。";
  ctx.fillStyle = "#292524";
  ctx.font = '900 26px "Noto Sans TC", sans-serif';
  ctx.textAlign = "center";
  const capLines = wrapTextLines(ctx, `「${captionText}」`, W - 110, 2);
  capLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 658 + i * 38);
  });

  // AI 毛孩回信氣泡框
  const boxY = 744;
  ctx.save();
  drawRoundedRect(ctx, 48, boxY, W - 96, 112, 20);
  ctx.fillStyle = "#FEF3C7";
  ctx.fill();
  ctx.strokeStyle = "#D97706";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = "#78350F";
  ctx.font = '700 21px "Noto Sans TC", sans-serif';
  ctx.textAlign = "left";
  const whisperLines = wrapTextLines(
    ctx,
    `🐾 ${params.petName} 的跨時空回信：${params.aiWhisper}`,
    W - 140,
    3
  );
  whisperLines.forEach((line, i) => {
    ctx.fillText(line, 70, boxY + 34 + i * 30);
  });
  ctx.restore();

  // 7. 底部品牌簽名
  ctx.fillStyle = "#A8A29E";
  ctx.font = '700 18px "Noto Sans TC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(
    "台灣寵物終身陪伴總站 · 時空回憶照相館  taiwan1.date",
    W / 2,
    904
  );

  return canvas.toDataURL("image/jpeg", 0.86);
}

export default function TimeTravelStudioPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [myPets, setMyPets] = useState<MyPetLite[]>([]);
  const [memories, setMemories] = useState<TimeTravelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // 表單狀態
  const [ownerPhoto, setOwnerPhoto] = useState("");
  const [petPhoto, setPetPhoto] = useState("");
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [petName, setPetName] = useState("馬吉");
  const [ownerAgeId, setOwnerAgeId] = useState<string>("child_6");
  const [petAgeId, setPetAgeId] = useState<string>("puppy_3m");
  const [sceneId, setSceneId] = useState<string>("alley");
  const [styleId, setStyleId] = useState<string>("storybook");
  const [caption, setCaption] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  // 生成結果狀態
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultMode, setResultMode] = useState<"AI_IMAGE" | "POLAROID_HYBRID">("POLAROID_HYBRID");
  const [resultWhisper, setResultWhisper] = useState("");
  const [resultPrompt, setResultPrompt] = useState("");
  const [resultMeta, setResultMeta] = useState<{
    ownerAgeLabel: string;
    petAgeLabel: string;
    sceneLabel: string;
    styleLabel: string;
  } | null>(null);

  const [saving, setSaving] = useState(false);
  const [savedDone, setSavedDone] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const loadStudio = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/time-travel", { cache: "no-store" });
      if (!res.ok) return;
      const d = await res.json();
      setIsLoggedIn(Boolean(d.isLoggedIn));
      setMyPets(d.myPets || []);
      setMemories(d.memories || []);
      if (d.myPets && d.myPets.length > 0 && !selectedPetId) {
        const first = d.myPets[0];
        setSelectedPetId(first.id);
        setPetName(first.name);
        setPetPhoto(first.avatarUrl);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedPetId]);

  useEffect(() => {
    loadStudio();
  }, [loadStudio]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    setGenError("");
    setSavedDone(false);

    try {
      const res = await fetch("/api/time-travel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "GENERATE",
          ownerPhoto: ownerPhoto || undefined,
          petPhoto: petPhoto || undefined,
          petName: petName.trim() || "我的寶貝",
          ownerAgeId,
          petAgeId,
          sceneId,
          styleId,
          caption: caption.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setGenError(data.error || "時空傳送門暫時擁擠，請稍後再試一次！");
        return;
      }

      setResultWhisper(data.aiWhisper || "");
      setResultPrompt(data.promptText || "");
      setResultMode(data.generationMode === "AI_IMAGE" ? "AI_IMAGE" : "POLAROID_HYBRID");
      setResultMeta({
        ownerAgeLabel: data.ownerAgeLabel,
        petAgeLabel: data.petAgeLabel,
        sceneLabel: data.sceneLabel,
        styleLabel: data.styleLabel,
      });

      if (data.generationMode === "AI_IMAGE" && data.generatedImageUrl) {
        setResultImage(data.generatedImageUrl);
      } else {
        const composed = await composePolaroidKeepsake({
          sceneBgUrl: data.sceneBgUrl || "/banners/neighborhood-care.jpg",
          ownerPhoto: ownerPhoto || undefined,
          petPhoto: petPhoto || undefined,
          petName: petName.trim() || "我的寶貝",
          ownerAgeLabel: data.ownerAgeLabel,
          petAgeLabel: data.petAgeLabel,
          sceneLabel: data.sceneLabel,
          caption: caption.trim(),
          aiWhisper: data.aiWhisper || "",
        });
        setResultImage(composed);
      }
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveToWall() {
    if (!resultImage || !resultMeta) return;
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/time-travel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "SAVE",
          petId: selectedPetId,
          petName: petName.trim() || "我的寶貝",
          ownerAgeLabel: resultMeta.ownerAgeLabel,
          petAgeLabel: resultMeta.petAgeLabel,
          sceneLabel: resultMeta.sceneLabel,
          styleLabel: resultMeta.styleLabel,
          caption: caption.trim(),
          aiWhisper: resultWhisper,
          imageUrl: resultImage,
          generationMode: resultMode,
          isPublic,
        }),
      });
      if (res.status === 401) {
        setLoginModalOpen(true);
        return;
      }
      if (res.ok) {
        setSavedDone(true);
        await loadStudio();
      }
    } finally {
      setSaving(false);
    }
  }

  function handleDownload() {
    if (!resultImage) return;
    const a = document.createElement("a");
    a.href = resultImage;
    a.download = `taiwan-pet-timetravel-${Date.now()}.jpg`;
    a.click();
  }

  async function handleCopyPrompt() {
    if (!resultPrompt) return;
    try {
      await navigator.clipboard.writeText(resultPrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // ignore
    }
  }

  async function handleLikeMemory(id: string) {
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, likesCount: m.likesCount + 1 } : m))
    );
    await fetch("/api/time-travel", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  }

  return (
    <main className="min-h-screen px-3.5 pt-4 pb-12 space-y-5">
      {/* 返回列 */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="btn-3d-sm bg-white text-stone-900 px-3 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          回總站大廳
        </Link>
        <span className="text-[11px] font-black bg-amber-200 text-stone-950 border border-stone-900 px-2.5 py-1 rounded-full">
          🕰️ 品牌靈魂企劃
        </span>
      </div>

      {/* 主視覺精神宣言橫幅 */}
      <header className="rounded-3xl border-[3px] border-[#5c3d28] bg-[#fffaf0] shadow-[0_5px_0_0_#3b2416] overflow-hidden">
        <div className="relative h-48 w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/time-travel/sample-childhood.jpg"
            alt="時空回憶照相館主視覺：童年自己與黃金獵犬夕陽擁抱"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2d1c11]/85 via-[#2d1c11]/25 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 space-y-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-black bg-amber-300 text-stone-950 px-2.5 py-0.5 rounded-full">
              <Clock className="w-3 h-3" />
              時空回憶照相館
            </span>
            <h1 className="text-lg font-black text-white leading-snug drop-shadow">
              把來不及拍下的時光，永遠留在這裡
            </h1>
          </div>
        </div>

        <div className="p-4 bg-gradient-to-r from-amber-50 via-[#fffaf0] to-orange-50 space-y-1.5">
          <p className="text-xs font-black text-[#5c3d28] leading-relaxed">
            💛 「{BRAND.spiritQuote}」
          </p>
          <p className="text-[11px] font-bold text-stone-600 leading-relaxed">
            上傳你與毛孩的照片，自由調整彼此的年紀——讓 6 歲的你抱抱現在的牠，或讓現在的你再抱一次剛到家的小奶狗，把最純粹的愛與思念永久封存。
          </p>
        </div>
      </header>

      {/* 時空合影製作台 */}
      <form
        onSubmit={handleGenerate}
        className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-4 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-stone-950 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-600" />
            第一步：放上你與毛孩的照片
          </h2>
          <span className="text-[10px] font-bold text-stone-500">可免登入先試玩</span>
        </div>

        {/* 快速帶入我家毛孩 */}
        {myPets.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-black text-stone-700">
              🐾 一鍵帶入我家毛孩照片：
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {myPets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPetId(p.id);
                    setPetName(p.name);
                    setPetPhoto(p.avatarUrl);
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl border-2 text-xs font-black ${
                    selectedPetId === p.id
                      ? "bg-amber-200 border-stone-900"
                      : "bg-stone-50 border-stone-200"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.avatarUrl}
                    alt={p.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-stone-900"
                  />
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ImageUploader
            value={ownerPhoto}
            onChange={setOwnerPhoto}
            label="🧑 主人照片（現在或童年照皆可）"
          />
          <ImageUploader
            value={petPhoto}
            onChange={setPetPhoto}
            label="🐶 毛孩照片（不傳將由站長馬吉陪你試拍）"
          />
        </div>

        <div>
          <label className="block text-xs font-black text-stone-800 mb-1">
            毛孩名字
          </label>
          <input
            type="text"
            maxLength={24}
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            placeholder="例：馬吉、豆豆、球球"
            className="w-full bg-stone-50 border-2 border-stone-300 focus:border-stone-900 rounded-2xl px-3 py-2 text-xs font-bold outline-none"
          />
        </div>

        {/* 第二步：時空雙轉盤 */}
        <div className="space-y-3 pt-2 border-t border-stone-200">
          <h2 className="text-sm font-black text-stone-950">
            ⏳ 第二步：轉動時空雙轉盤（自由調整彼此年紀）
          </h2>

          <div className="space-y-1.5">
            <span className="text-xs font-black text-stone-700">🧑 主人的時空年紀</span>
            <div className="grid grid-cols-2 gap-1.5">
              {TIME_TRAVEL_OWNER_AGES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setOwnerAgeId(a.id)}
                  className={`py-2 px-2.5 rounded-2xl border-2 text-xs font-black text-left transition ${
                    ownerAgeId === a.id
                      ? "bg-amber-300 border-stone-900 shadow-[0_2px_0_0_#1c1917]"
                      : "bg-[#faf6f0] border-stone-200 text-stone-700"
                  }`}
                >
                  {a.emoji} {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-black text-stone-700">🐶 毛孩的時空年紀</span>
            <div className="grid grid-cols-2 gap-1.5">
              {TIME_TRAVEL_PET_AGES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setPetAgeId(a.id)}
                  className={`py-2 px-2.5 rounded-2xl border-2 text-xs font-black text-left transition ${
                    petAgeId === a.id
                      ? "bg-orange-300 border-stone-900 shadow-[0_2px_0_0_#1c1917]"
                      : "bg-[#faf6f0] border-stone-200 text-stone-700"
                  }`}
                >
                  {a.emoji} {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-black text-stone-700">🗺️ 選擇相聚的時空場景</span>
            <div className="grid grid-cols-2 gap-1.5">
              {TIME_TRAVEL_SCENES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSceneId(s.id)}
                  className={`py-2 px-2.5 rounded-2xl border-2 text-xs font-black text-left transition ${
                    sceneId === s.id
                      ? "bg-emerald-200 border-stone-900 shadow-[0_2px_0_0_#1c1917]"
                      : "bg-[#faf6f0] border-stone-200 text-stone-700"
                  }`}
                >
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-black text-stone-700">🎨 回憶畫風</span>
            <div className="grid grid-cols-3 gap-1.5">
              {TIME_TRAVEL_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyleId(st.id)}
                  className={`py-2 px-2 rounded-2xl border-2 text-[11px] font-black text-center transition ${
                    styleId === st.id
                      ? "bg-violet-200 border-stone-900 shadow-[0_2px_0_0_#1c1917]"
                      : "bg-[#faf6f0] border-stone-200 text-stone-700"
                  }`}
                >
                  {st.emoji} {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 第三步：留一句話 */}
        <div className="space-y-1.5 pt-2 border-t border-stone-200">
          <label className="block text-xs font-black text-stone-800">
            💌 想對那個時空的自己與毛孩說的一句話（可選）
          </label>
          <textarea
            rows={2}
            maxLength={120}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="例：謝謝你來到我身邊，陪 6 歲的我不再覺得孤單…"
            className="w-full bg-stone-50 border-2 border-stone-300 focus:border-stone-900 rounded-2xl px-3 py-2 text-xs font-bold outline-none resize-none"
          />
        </div>

        {genError && (
          <div className="bg-rose-50 border-2 border-rose-300 text-rose-800 rounded-2xl p-2.5 text-xs font-bold">
            {genError}
          </div>
        )}

        <button
          type="submit"
          disabled={generating}
          className="btn-3d w-full bg-gradient-to-r from-amber-300 via-orange-300 to-rose-300 text-stone-950 py-3.5 rounded-2xl text-sm font-black flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {generating
            ? "🕰️ 正在穿梭時空洗照片、寫跨時空回信中…"
            : "✨ 啟動時空照相機・生成專屬回憶合影"}
        </button>
      </form>

      {/* 生成結果預覽區 */}
      {resultImage && resultMeta && (
        <section className="bg-[#fffaf0] rounded-3xl border-[3px] border-stone-900 shadow-[0_6px_0_0_#1c1917] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-black text-stone-950">
              🎉 你的時空回憶照洗出來了！
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 border border-violet-300">
              {resultMode === "AI_IMAGE"
                ? "✨ Gemini AI 原生繪製"
                : "🎞️ 繪本拍立得 × Gemini 時空回信"}
            </span>
          </div>

          <div className="rounded-2xl overflow-hidden border-2 border-stone-900 shadow-md bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resultImage}
              alt="時空回憶合影成品"
              className="w-full h-auto block"
            />
          </div>

          {resultWhisper && (
            <div className="bg-amber-100/80 border-2 border-amber-400 rounded-2xl p-3 text-xs font-extrabold text-amber-950 leading-relaxed">
              🐾 {petName} 的跨時空回信：「{resultWhisper}」
            </div>
          )}

          {/* 公開／私密切換 */}
          <div className="flex items-center justify-between bg-white rounded-2xl border border-stone-300 px-3 py-2">
            <span className="text-xs font-black text-stone-800 flex items-center gap-1.5">
              {isPublic ? (
                <>
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  公開掛上全站「時空回憶牆」療癒大家
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-stone-500" />
                  僅自己私密珍藏（不公開）
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => setIsPublic((v) => !v)}
              className="text-[11px] font-black text-orange-700 underline"
            >
              切換
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="btn-3d-sm bg-white text-stone-950 py-2.5 rounded-2xl text-xs font-black flex items-center justify-center gap-1"
            >
              <Download className="w-4 h-4" />
              下載保存
            </button>
            <button
              type="button"
              onClick={handleSaveToWall}
              disabled={saving || savedDone}
              className="btn-3d-sm bg-emerald-300 text-stone-950 py-2.5 rounded-2xl text-xs font-black flex items-center justify-center gap-1 disabled:opacity-60"
            >
              <BookmarkCheck className="w-4 h-4" />
              {savedDone
                ? "已永久收藏！"
                : saving
                ? "收藏中…"
                : "永久留存到回憶牆"}
            </button>
          </div>

          {resultPrompt && (
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="w-full py-2 rounded-xl border border-dashed border-stone-400 text-[11px] font-bold text-stone-600 hover:text-stone-950 flex items-center justify-center gap-1"
            >
              {copiedPrompt ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  已複製英文 AI 生圖提示詞！
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  複製這組專屬 AI 生圖咒語（可貼去進階生圖）
                </>
              )}
            </button>
          )}
        </section>
      )}

      {/* 全站時空回憶牆 */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-black text-stone-950">
            🖼️ 全站時空回憶牆
          </h2>
          <span className="text-[11px] font-bold text-stone-500">
            每一張都是跨越時間的愛
          </span>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border-2 border-stone-200 p-8 text-center text-xs font-bold text-stone-500">
            載入時空回憶牆中…
          </div>
        ) : (
          <div className="space-y-4">
            {memories.map((m) => (
              <article
                key={m.id}
                className="bg-[#fffdf9] rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] overflow-hidden"
              >
                <div className="p-3 pb-0">
                  <div className="relative rounded-2xl overflow-hidden border border-stone-300 bg-amber-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.imageUrl}
                      alt={`${m.petName} 的時空回憶`}
                      className="w-full h-auto block"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-stone-950/80 text-amber-200 text-[10px] font-black px-2.5 py-1 rounded-full">
                      🕰️ {m.ownerAgeLabel} × {m.petAgeLabel}
                    </span>
                    {!m.isPublic && (
                      <span className="absolute top-2.5 right-2.5 bg-stone-800/90 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                        🔒 僅自己可見
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 space-y-2">
                  {m.caption && (
                    <p className="text-xs font-black text-stone-900 leading-relaxed">
                      「{m.caption}」
                    </p>
                  )}
                  {m.aiWhisper && (
                    <p className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-2 leading-relaxed">
                      🐾 {m.petName}：{m.aiWhisper}
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-bold text-stone-500">
                      {m.authorName} · {m.sceneLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleLikeMemory(m.id)}
                      className="btn-3d-sm bg-rose-100 hover:bg-rose-200 text-rose-900 px-3 py-1 rounded-xl text-[11px] font-black inline-flex items-center gap-1"
                    >
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-600" />
                      暖心共鳴 {m.likesCount}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <SiteFooter />

      <LoginPromptModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        title="永久珍藏這張時空回憶 💛"
        subtitle="領取 3 秒訪客通行證或登入 Google，即可把你與毛孩的跨時空合影永久留存到回憶牆！"
        callbackUrl="/time-travel"
      />
    </main>
  );
}
