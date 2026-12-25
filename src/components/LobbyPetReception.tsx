"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Send, Sparkles, Camera, Home, X, Bell, ChevronDown, ChevronUp, CheckCheck } from "lucide-react";
import { BRAND } from "@/lib/petConstants";
import { ImageUploader } from "@/components/ImageUploader";

interface LobbyInteraction {
  id: string;
  petId: string;
  petName: string;
  petAvatarUrl: string;
  actorName: string;
  actorCity: string;
  action: "PAT" | "TREAT" | "CHAT";
  message: string;
  isRead: boolean;
  createdAt: string;
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "剛剛";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分鐘前`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} 小時前`;
  return `${Math.floor(diffSec / 86400)} 天前`;
}

function describeInteraction(item: LobbyInteraction): string {
  const from = item.actorCity ? `${item.actorCity}・${item.actorName}` : item.actorName;
  if (item.action === "TREAT") return `${from} 送了零食給 ${item.petName} 🦴`;
  if (item.action === "CHAT") {
    return item.message
      ? `${from} 對 ${item.petName} 說：「${item.message}」`
      : `${from} 跟 ${item.petName} 打了招呼 💬`;
  }
  return `${from} 剛剛摸了 ${item.petName} 的頭 💖`;
}

interface LobbyPet {
  id: string;
  name: string;
  species: string;
  breed: string;
  avatarUrl: string;
  personality: string;
  city: string;
  district: string;
  ownerName: string;
  isOwner: boolean;
  isMaji: boolean;
  allowLobbyChat: boolean;
  lobbyPatCount: number;
  lobbyTreatCount: number;
  greeting: string;
  moodEmoji: string;
}

const LOCAL_GUEST_PET_KEY = "pet_station_lobby_guest_pet_v1";

const SPECIES_OPTIONS = [
  { id: "DOG", label: "🐶 狗狗" },
  { id: "CAT", label: "🐱 貓咪" },
  { id: "OTHER", label: "🐰 其他毛孩" },
];

const PERSONALITY_CHIPS = [
  "貪吃鬼",
  "黏人精",
  "傻大個",
  "傲嬌主子",
  "溫柔天使",
  "探險王",
];

function loadLocalGuestPet(): LobbyPet | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LOCAL_GUEST_PET_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.name) return null;
    const sound = parsed.species === "CAT" ? "喵" : parsed.species === "OTHER" ? "啾" : "汪";
    return {
      id: "local-guest-pet",
      name: String(parsed.name),
      species: String(parsed.species || "DOG"),
      breed: String(parsed.breed || "可愛毛孩"),
      avatarUrl: String(parsed.avatarUrl || BRAND.logoPhoto),
      personality: String(parsed.personality || "黏人精"),
      city: "我的家",
      district: "",
      ownerName: "你",
      isOwner: true,
      isMaji: false,
      allowLobbyChat: false,
      lobbyPatCount: Number(parsed.lobbyPatCount || 0),
      lobbyTreatCount: Number(parsed.lobbyTreatCount || 0),
      greeting: `${sound}！你回來啦～${parsed.name}一直在總站大廳門口等你喔！先摸摸我的頭或跟我說句話嘛 💛`,
      moodEmoji: "💛",
    };
  } catch {
    return null;
  }
}

export function LobbyPetReception() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [maji, setMaji] = useState<LobbyPet | null>(null);
  const [myPets, setMyPets] = useState<LobbyPet[]>([]);
  const [neighborPets, setNeighborPets] = useState<LobbyPet[]>([]);
  const [localGuestPet, setLocalGuestPet] = useState<LobbyPet | null>(null);
  const [recentInteractions, setRecentInteractions] = useState<LobbyInteraction[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showInteractions, setShowInteractions] = useState(false);

  const [activePet, setActivePet] = useState<LobbyPet | null>(null);
  const [neighborIdx, setNeighborIdx] = useState(0);
  const [speech, setSpeech] = useState("");
  const [moodEmoji, setMoodEmoji] = useState("💛");
  const [replySource, setReplySource] = useState<"ai" | "local">("local");

  const [chatInput, setChatInput] = useState("");
  const [sending, setSending] = useState(false);
  const [floatingBurst, setFloatingBurst] = useState<string | null>(null);

  // 10秒快速放上我家毛孩抽屜
  const [showQuickSetup, setShowQuickSetup] = useState(false);
  const [qName, setQName] = useState("");
  const [qSpecies, setQSpecies] = useState("DOG");
  const [qPersonality, setQPersonality] = useState("黏人精");
  const [qAvatar, setQAvatar] = useState("");
  const [qAllowNeighbor, setQAllowNeighbor] = useState(true);
  const [savingQuick, setSavingQuick] = useState(false);

  const selectPet = useCallback((pet: LobbyPet) => {
    setActivePet(pet);
    setSpeech(pet.greeting);
    setMoodEmoji(pet.moodEmoji || "🐾");
    setReplySource("local");
  }, []);

  const loadLobby = useCallback(async () => {
    try {
      const res = await fetch("/api/lobby", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setIsLoggedIn(Boolean(data.isLoggedIn));
      setMaji(data.maji || null);
      setMyPets(data.myPets || []);
      setNeighborPets(data.neighborPets || []);
      setRecentInteractions(data.recentInteractions || []);
      setUnreadCount(Number(data.unreadInteractionCount || 0));

      const savedLocal = loadLocalGuestPet();
      setLocalGuestPet(savedLocal);

      if (data.myPets && data.myPets.length > 0) {
        selectPet(data.myPets[0]);
      } else if (savedLocal) {
        selectPet(savedLocal);
      } else if (data.maji) {
        selectPet(data.maji);
      }
    } catch {
      // ignore network blip
    }
  }, [selectPet]);

  useEffect(() => {
    loadLobby();
  }, [loadLobby]);

  function triggerBurst(emoji: string) {
    setFloatingBurst(emoji);
    setTimeout(() => setFloatingBurst(null), 900);
  }

  async function markInteractionsRead() {
    if (unreadCount <= 0) return;
    setUnreadCount(0);
    setRecentInteractions((prev) => prev.map((it) => ({ ...it, isRead: true })));
    try {
      await fetch("/api/lobby", { method: "PATCH" });
    } catch {
      // ignore
    }
  }

  function toggleInteractionsPanel() {
    setShowInteractions((prev) => {
      const next = !prev;
      if (next && unreadCount > 0) {
        void markInteractionsRead();
      }
      return next;
    });
  }

  function handleCycleNeighbor() {
    const pool: LobbyPet[] = [...neighborPets];
    if (maji && (!activePet || !activePet.isMaji)) {
      pool.push(maji);
    }
    if (pool.length === 0) {
      if (maji) selectPet(maji);
      return;
    }
    const nextIdx = neighborIdx % pool.length;
    setNeighborIdx(nextIdx + 1);
    selectPet(pool[nextIdx]);
    triggerBurst("🐾");
  }

  function handleBackToMyPet() {
    if (myPets.length > 0) {
      const currentIdx = myPets.findIndex((p) => p.id === activePet?.id);
      const next = myPets[(currentIdx + 1) % myPets.length];
      selectPet(next);
      triggerBurst("🏠");
    } else if (localGuestPet) {
      selectPet(localGuestPet);
      triggerBurst("🏠");
    }
  }

  async function handleQuickAction(action: "PAT" | "TREAT") {
    if (!activePet || sending) return;
    triggerBurst(action === "PAT" ? "💖" : "🦴");
    setSending(true);
    try {
      const res = await fetch("/api/lobby", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          petId: activePet.id,
          customPet:
            activePet.id === "local-guest-pet"
              ? {
                  name: activePet.name,
                  species: activePet.species,
                  breed: activePet.breed,
                  personality: activePet.personality,
                }
              : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.reply) {
        setSpeech(data.reply);
        setMoodEmoji(data.moodEmoji || (action === "PAT" ? "🥰" : "🦴"));
        setReplySource("local");

        const nextPat =
          activePet.id === "local-guest-pet"
            ? activePet.lobbyPatCount + (action === "PAT" ? 1 : 0)
            : data.lobbyPatCount ?? activePet.lobbyPatCount;
        const nextTreat =
          activePet.id === "local-guest-pet"
            ? activePet.lobbyTreatCount + (action === "TREAT" ? 1 : 0)
            : data.lobbyTreatCount ?? activePet.lobbyTreatCount;

        const updated: LobbyPet = {
          ...activePet,
          lobbyPatCount: nextPat,
          lobbyTreatCount: nextTreat,
        };
        setActivePet(updated);

        if (activePet.id === "local-guest-pet") {
          setLocalGuestPet(updated);
          try {
            localStorage.setItem(LOCAL_GUEST_PET_KEY, JSON.stringify(updated));
          } catch {
            // ignore
          }
        }
      }
    } finally {
      setSending(false);
    }
  }

  async function handleChatSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activePet || !chatInput.trim() || sending) return;
    const msg = chatInput.trim();
    setChatInput("");
    setSending(true);
    try {
      const res = await fetch("/api/lobby", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHAT",
          petId: activePet.id,
          message: msg,
          customPet:
            activePet.id === "local-guest-pet"
              ? {
                  name: activePet.name,
                  species: activePet.species,
                  breed: activePet.breed,
                  personality: activePet.personality,
                }
              : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.reply) {
        setSpeech(data.reply);
        setMoodEmoji(data.moodEmoji || "🐾");
        setReplySource(data.source === "ai" ? "ai" : "local");
        triggerBurst(data.source === "ai" ? "✨" : "💬");
      }
    } finally {
      setSending(false);
    }
  }

  async function handleSaveQuickPet(e: React.FormEvent) {
    e.preventDefault();
    if (!qName.trim()) return;
    setSavingQuick(true);
    const chosenAvatar = qAvatar.trim() || BRAND.logoPhoto;

    try {
      if (isLoggedIn) {
        const res = await fetch("/api/pets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: qName.trim(),
            species: qSpecies,
            breed: qSpecies === "CAT" ? "可愛貓咪" : qSpecies === "OTHER" ? "可愛毛孩" : "米克斯",
            personality: qPersonality,
            avatarUrl: chosenAvatar,
            allowLobbyChat: qAllowNeighbor,
          }),
        });
        if (res.ok) {
          setShowQuickSetup(false);
          setQName("");
          setQAvatar("");
          await loadLobby();
          triggerBurst("🎉");
          return;
        }
      }

      // Lv.0 純訪客：直接存進瀏覽器，0 秒就能和自己上傳頭貼的毛孩互動！
      const sound = qSpecies === "CAT" ? "喵" : qSpecies === "OTHER" ? "啾" : "汪";
      const guestPet: LobbyPet = {
        id: "local-guest-pet",
        name: qName.trim(),
        species: qSpecies,
        breed: qSpecies === "CAT" ? "可愛貓咪" : qSpecies === "OTHER" ? "可愛毛孩" : "可愛狗狗",
        avatarUrl: chosenAvatar,
        personality: qPersonality,
        city: "我的家",
        district: "",
        ownerName: "你",
        isOwner: true,
        isMaji: false,
        allowLobbyChat: false,
        lobbyPatCount: 0,
        lobbyTreatCount: 0,
        greeting: `${sound}！嗨～我是${qName.trim()}！我已經到大廳接待處報到囉，快摸摸我或跟我說話嘛 💛`,
        moodEmoji: "💛",
      };
      try {
        localStorage.setItem(LOCAL_GUEST_PET_KEY, JSON.stringify(guestPet));
      } catch {
        // ignore quota
      }
      setLocalGuestPet(guestPet);
      selectPet(guestPet);
      setShowQuickSetup(false);
      setQName("");
      setQAvatar("");
      triggerBurst("🎉");
    } finally {
      setSavingQuick(false);
    }
  }

  if (!activePet) {
    return (
      <div className="bg-[#fffaf0] rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-4 animate-pulse">
        <div className="h-20 rounded-2xl bg-amber-100/70" />
      </div>
    );
  }

  const hasOwnPet = myPets.length > 0 || Boolean(localGuestPet);
  const roleBadge = activePet.isMaji
    ? "🐾 站長迎賓"
    : activePet.isOwner
    ? "🏠 我家寶貝"
    : `🏘️ 鄰居串門子 · ${activePet.city}${activePet.district}`;

  return (
    <section
      aria-label="總站大廳毛孩接待處"
      className="relative rounded-3xl border-[3px] border-[#5c3d28] bg-gradient-to-b from-[#fff7e8] via-[#fffdf7] to-[#f8efe0] shadow-[0_5px_0_0_#3b2416] overflow-hidden"
    >
      {/* 繪本風溫暖木屋大廳主視覺橫幅 */}
      <div className="relative h-32 sm:h-36 w-full overflow-hidden border-b-2 border-[#5c3d28]/30 bg-[#f6e8d2]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/banners/lobby-hero.jpg"
          alt="台灣寵物終身陪伴總站溫暖木屋大廳插畫"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#3b2416]/75 via-[#3b2416]/15 to-transparent" />
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
          <span className="bg-[#5c3d28]/95 text-amber-100 text-[11px] font-black px-2.5 py-1 rounded-full shadow-sm border border-amber-200/40">
            🛎️ 大廳接待處
          </span>
          <span
            className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border border-stone-900/30 shadow-sm truncate ${
              activePet.isOwner
                ? "bg-amber-200 text-stone-950"
                : activePet.isMaji
                ? "bg-orange-200 text-stone-950"
                : "bg-sky-100 text-sky-900"
            }`}
          >
            {roleBadge}
          </span>
        </div>
        <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between gap-2">
          <p className="text-[11px] font-black text-amber-50 drop-shadow-sm leading-tight">
            歡迎回到陪伴總站！點頭像摸摸毛孩，或直接聊天撒嬌 💛
          </p>
        </div>
      </div>

      <div className="p-3.5 space-y-3">
        {/* 切換毛孩操作列 */}
        <div className="flex items-center justify-end gap-1.5 flex-wrap">
          {hasOwnPet && (!activePet.isOwner || myPets.length > 1) && (
            <button
              type="button"
              onClick={handleBackToMyPet}
              className="btn-3d-sm bg-amber-200 text-stone-950 text-[10px] font-black px-2 py-1 rounded-xl inline-flex items-center gap-1"
            >
              <Home className="w-3 h-3" />
              {activePet.isOwner ? "換我家另一隻" : "回我家毛孩"}
            </button>
          )}
          <button
            type="button"
            onClick={handleCycleNeighbor}
            className="btn-3d-sm bg-white text-stone-900 text-[10px] font-black px-2 py-1 rounded-xl inline-flex items-center gap-1"
            title="拜訪台灣各地鄰居的毛孩"
          >
            <RefreshCw className="w-3 h-3 text-orange-600" />
            換鄰居毛孩
          </button>
        </div>

      {/* 主舞台：超大毛孩圓形大頭貼（放大 2 倍，清楚看見毛孩神情！） + 撒嬌對話氣泡 */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3.5">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => handleQuickAction("PAT")}
            title={`摸摸 ${activePet.name} 的頭`}
            className={`relative w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden border-[4px] border-stone-900 shadow-[0_5px_0_0_#1c1917] bg-white transition-transform active:scale-95 ${
              floatingBurst ? "scale-105" : "hover:scale-105"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePet.avatarUrl || BRAND.logoPhoto}
              alt={activePet.name}
              className="w-full h-full object-cover"
            />
          </button>

          {/* 心情小氣泡 */}
          <span className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-white border-2 border-stone-900 flex items-center justify-center text-base shadow-md">
            {moodEmoji}
          </span>

          {/* 互動愛心／骨頭噴發動畫 */}
          {floatingBurst && (
            <span className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-3xl animate-bounce">
              {floatingBurst}
            </span>
          )}
        </div>

        <div className="w-full flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-sm font-black text-stone-950 truncate">
                {activePet.name}
              </span>
              <span className="text-[10px] font-extrabold text-stone-500 truncate">
                {activePet.personality || activePet.breed}
              </span>
            </div>
            {replySource === "ai" && (
              <span className="shrink-0 inline-flex items-center gap-0.5 text-[9px] font-black bg-violet-100 text-violet-800 border border-violet-300 px-1.5 py-0.5 rounded-full">
                <Sparkles className="w-2.5 h-2.5" />
                AI
              </span>
            )}
          </div>

          {/* 對話氣泡 */}
          <div className="relative bg-white rounded-2xl rounded-tl-sm border-2 border-stone-900 px-3 py-2 shadow-[0_2px_0_0_#1c1917]">
            <p className="text-xs font-extrabold text-stone-800 leading-relaxed">
              {sending ? `（${activePet.name} 歪著頭思考中…🐾）` : speech}
            </p>
          </div>

          {/* 暖心互動統計 */}
          <div className="flex items-center justify-between text-[10px] font-bold text-stone-500 px-0.5">
            <span>
              💖 被摸 {activePet.lobbyPatCount} 次 · 🦴 收到 {activePet.lobbyTreatCount} 零食
            </span>
            {!activePet.isOwner && !activePet.isMaji && (
              <span className="truncate">飼主：{activePet.ownerName}</span>
            )}
          </div>
        </div>
      </div>

      {/* 一鍵快速互動鈕（免打字也能玩！） */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => handleQuickAction("PAT")}
          disabled={sending}
          className="btn-3d-sm bg-rose-100 hover:bg-rose-200 text-stone-950 text-[11px] font-black px-2.5 py-1.5 rounded-xl"
        >
          👋 摸摸頭
        </button>
        <button
          type="button"
          onClick={() => handleQuickAction("TREAT")}
          disabled={sending}
          className="btn-3d-sm bg-amber-200 hover:bg-amber-300 text-stone-950 text-[11px] font-black px-2.5 py-1.5 rounded-xl"
        >
          🦴 給零食
        </button>
        <button
          type="button"
          onClick={() => setShowQuickSetup((v) => !v)}
          className="btn-3d-sm bg-emerald-100 hover:bg-emerald-200 text-stone-950 text-[11px] font-black px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1 ml-auto"
        >
          <Camera className="w-3 h-3" />
          {hasOwnPet ? "新增／換我家毛孩" : "📸 10秒換成我家毛孩"}
        </button>
      </div>

      {/* 10秒快速設定我家毛孩（訪客 & 會員都能立刻上傳大頭貼跟自家寶貝對話） */}
      {showQuickSetup && (
        <form
          onSubmit={handleSaveQuickPet}
          className="bg-white rounded-2xl border-2 border-stone-900 p-3 space-y-2.5 shadow-inner"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-stone-950">
              📸 放上我家毛孩大頭照，讓牠在大廳迎接你！
            </span>
            <button
              type="button"
              onClick={() => setShowQuickSetup(false)}
              className="p-1 rounded-full bg-stone-100 text-stone-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <ImageUploader
            value={qAvatar}
            onChange={setQAvatar}
            label="上傳毛孩大頭照（不傳會自動套用總站黃金獵犬 Logo）"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              maxLength={24}
              value={qName}
              onChange={(e) => setQName(e.target.value)}
              placeholder="毛孩名字（例：豆豆）"
              className="bg-stone-50 border-2 border-stone-300 focus:border-stone-900 rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none"
            />
            <div className="flex gap-1">
              {SPECIES_OPTIONS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setQSpecies(sp.id)}
                  className={`flex-1 rounded-xl border-2 text-[10px] font-black py-1.5 ${
                    qSpecies === sp.id
                      ? "bg-amber-300 border-stone-900 text-stone-950"
                      : "bg-stone-50 border-stone-300 text-stone-600"
                  }`}
                >
                  {sp.label.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {PERSONALITY_CHIPS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setQPersonality(tag)}
                className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                  qPersonality === tag
                    ? "bg-stone-900 text-amber-300 border-stone-900"
                    : "bg-stone-50 text-stone-700 border-stone-300"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>

          {isLoggedIn ? (
            <label className="flex items-center gap-2 text-[11px] font-bold text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={qAllowNeighbor}
                onChange={(e) => setQAllowNeighbor(e.target.checked)}
                className="accent-orange-500"
              />
              🏡 允許台灣其他鄰居在大廳跟牠打招呼（隨時可關閉）
            </label>
          ) : (
            <p className="text-[10px] font-bold text-amber-800 bg-amber-50 rounded-xl px-2.5 py-1.5">
              💡 免登入可直接試玩！日後領取訪客通行證或 Google 登入即可永久同步到雲端。
            </p>
          )}

          <button
            type="submit"
            disabled={savingQuick || !qName.trim()}
            className="w-full btn-3d-sm bg-amber-300 text-stone-950 py-2 rounded-xl text-xs font-black disabled:opacity-50"
          >
            {savingQuick ? "報到中…" : "✨ 讓牠馬上到大廳迎接我！"}
          </button>
        </form>
      )}

      {/* 簡短打字對話欄 */}
      <form onSubmit={handleChatSubmit} className="flex items-center gap-1.5">
        <input
          type="text"
          maxLength={100}
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder={`跟 ${activePet.name} 說句話…（例：今天好累喔）`}
          className="flex-1 min-w-0 bg-white border-2 border-stone-900 rounded-2xl px-3 py-2 text-xs font-bold text-stone-900 placeholder:text-stone-400 outline-none focus:ring-2 focus:ring-amber-300"
        />
        <button
          type="submit"
          disabled={sending || !chatInput.trim()}
          className="btn-3d-sm bg-orange-400 text-stone-950 px-3 py-2 rounded-2xl text-xs font-black inline-flex items-center gap-1 shrink-0 disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          送出
        </button>
      </form>

      {/* 鄰居剛剛摸了你家毛孩 — 溫馨互動通知紀錄 */}
      {isLoggedIn && myPets.length > 0 && (
        <div className="pt-1 border-t border-amber-200/80">
          {recentInteractions.length > 0 ? (
            <div className="space-y-2">
              <button
                type="button"
                onClick={toggleInteractionsPanel}
                className={`w-full flex items-center justify-between gap-2 rounded-2xl px-3 py-2 border-2 transition-colors text-left ${
                  unreadCount > 0
                    ? "bg-rose-50 border-rose-400 hover:bg-rose-100/80"
                    : "bg-amber-50/80 border-amber-300 hover:bg-amber-100/70"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${
                      unreadCount > 0
                        ? "bg-rose-500 text-white animate-pulse"
                        : "bg-amber-200 text-stone-900"
                    }`}
                  >
                    <Bell className="w-3 h-3" />
                    {unreadCount > 0 ? `${unreadCount} 則新摸摸` : "鄰居足跡"}
                  </span>
                  <span className="text-[11px] font-extrabold text-stone-800 truncate">
                    {describeInteraction(recentInteractions[0])}
                  </span>
                </div>
                <span className="shrink-0 text-stone-500">
                  {showInteractions ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>

              {showInteractions && (
                <div className="bg-white rounded-2xl border-2 border-stone-900 p-2.5 space-y-2 shadow-inner">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-black text-stone-900">
                      💌 最近來找我家毛孩玩的鄰居
                    </span>
                    <button
                      type="button"
                      onClick={markInteractionsRead}
                      className="text-[10px] font-black text-amber-800 hover:text-stone-950 inline-flex items-center gap-0.5"
                    >
                      <CheckCheck className="w-3 h-3" />
                      全部已讀
                    </button>
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-0.5">
                    {recentInteractions.map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-start gap-2 rounded-xl px-2.5 py-1.5 border ${
                          item.isRead
                            ? "bg-stone-50 border-stone-200"
                            : "bg-rose-50/70 border-rose-200"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.petAvatarUrl || BRAND.logoPhoto}
                          alt={item.petName}
                          className="w-14 h-14 rounded-full object-cover border-2 border-stone-900 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-extrabold text-stone-800 leading-snug">
                            {describeInteraction(item)}
                          </p>
                          <p className="text-[10px] font-bold text-stone-400 mt-0.5">
                            {formatRelativeTime(item.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-[10px] font-bold text-stone-500 text-center py-0.5">
              💌 當鄰居在大廳摸摸你家毛孩或送零食時，溫馨足跡會顯示在這裡喔！
            </p>
          )}
        </div>
      )}
      </div>
    </section>
  );
}
