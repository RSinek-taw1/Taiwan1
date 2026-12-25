"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Sparkles,
  Flame,
  Bone,
  MessageCircleHeart,
  Plus,
  Send,
  X,
  BookOpen,
} from "lucide-react";
import { ImageUploader } from "@/components/ImageUploader";
import { SiteFooter } from "@/components/SiteFooter";
import { BRAND, PET_PERSONALITIES } from "@/lib/petConstants";

interface MemorialMsg {
  id: string;
  senderName: string;
  role: string;
  content: string;
  createdAt: string;
}

interface MemorialItem {
  id: string;
  petName: string;
  breed: string;
  photoUrl: string;
  birthYear: string;
  passedDate: string;
  personality: string;
  favoriteThing: string;
  catchphrase: string;
  story: string;
  candleCount: number;
  treatCount: number;
  owner: { displayName: string };
  messages: MemorialMsg[];
}

export default function MemorialPage() {
  const [memorials, setMemorials] = useState<MemorialItem[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeMemorial, setActiveMemorial] = useState<MemorialItem | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [sending, setSending] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [petName, setPetName] = useState("");
  const [breed, setBreed] = useState("黃金獵犬");
  const [birthYear, setBirthYear] = useState("");
  const [passedDate, setPassedDate] = useState("");
  const [personality, setPersonality] = useState<string>(PET_PERSONALITIES[0]);
  const [favoriteThing, setFavoriteThing] = useState("雞肉乾與公園散步");
  const [catchphrase, setCatchphrase] = useState("汪！我一直都在雲端守著你喔");
  const [story, setStory] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [creating, setCreating] = useState(false);

  const loadMemorials = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/memorials", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setMemorials(d.memorials || []);
        setIsLoggedIn(Boolean(d.isLoggedIn));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemorials();
  }, [loadMemorials]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!petName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/memorials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          petName: petName.trim(),
          breed: breed.trim(),
          birthYear,
          passedDate,
          personality,
          favoriteThing: favoriteThing.trim(),
          catchphrase: catchphrase.trim(),
          story: story.trim(),
          photoUrl,
        }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (res.ok) {
        const d = await res.json();
        setShowCreate(false);
        setPetName("");
        setStory("");
        setPhotoUrl("");
        await loadMemorials();
        if (d.memorial) setActiveMemorial(d.memorial);
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMemorial || !chatInput.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/memorials/${activeMemorial.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: chatInput.trim() }),
      });
      if (res.ok) {
        const d = await res.json();
        const updatedMsgs = [...activeMemorial.messages, d.userMsg, d.petMsg];
        const nextActive = { ...activeMemorial, messages: updatedMsgs };
        setActiveMemorial(nextActive);
        setMemorials((prev) =>
          prev.map((m) => (m.id === activeMemorial.id ? nextActive : m))
        );
        setChatInput("");
      }
    } finally {
      setSending(false);
    }
  }

  async function handleBlessing(id: string, action: "CANDLE" | "TREAT") {
    const res = await fetch(`/api/memorials/${id}/chat`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const d = await res.json();
      setMemorials((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, candleCount: d.candleCount, treatCount: d.treatCount }
            : m
        )
      );
      if (activeMemorial?.id === id) {
        setActiveMemorial((prev) =>
          prev
            ? { ...prev, candleCount: d.candleCount, treatCount: d.treatCount }
            : null
        );
      }
    }
  }

  return (
    <main className="min-h-screen px-3.5 pt-4 pb-10 space-y-4">
      {/* 彩虹橋主視覺卡片（柔美水彩繪本插畫） */}
      <header className="bg-gradient-to-br from-indigo-950 via-violet-900 to-slate-900 text-white rounded-3xl border-2 border-stone-900 shadow-[0_5px_0_0_#1c1917] overflow-hidden">
        <div className="relative h-44 w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/banners/rainbow-bridge.jpg"
            alt="彩虹橋寵物紀念花園水彩插畫"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-950 via-indigo-950/35 to-transparent" />
          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/75 backdrop-blur-sm border border-amber-200/40 text-xs font-black text-amber-200">
            <Sparkles className="w-3.5 h-3.5" />
            彩虹橋・寵物離世心靈專區
          </div>
        </div>
        <div className="px-5 pb-5 pt-2 space-y-3">
          <h1 className="text-xl font-black leading-snug">
            🌈 讓思念的毛孩，在雲端永遠活著陪你說話
          </h1>
          <p className="text-xs text-indigo-100 leading-relaxed">
            牠沒有真的離開，只是換了一種方式住在你的心裡與這裡。為去當小天使的寶貝建立專屬數位紀念屋，隨時點亮蠟燭、送牠最愛的零食，跟牠聊聊今天發生的事。
          </p>
          <button
            onClick={() => {
              if (!isLoggedIn) {
                window.location.href = "/login";
                return;
              }
              setShowCreate(true);
            }}
            className="btn-3d-sm w-full bg-amber-300 text-stone-950 py-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            為我的小天使建立彩虹橋數位紀念屋
          </button>
        </div>
      </header>

      {/* 彩虹橋數位永生毛孩列表 */}
      <section className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-3xl border-2 border-stone-200 p-8 text-center text-sm font-bold text-stone-500">
            正在點亮彩虹橋星空…
          </div>
        ) : memorials.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-stone-900 p-6 text-center space-y-2">
            <div className="text-3xl">🌟</div>
            <p className="text-sm font-black text-stone-900">
              這裡是一片安靜溫柔的星空
            </p>
            <p className="text-xs text-stone-600">
              點擊上方按鈕，為思念的毛孩建立第一個數位紀念屋。
            </p>
          </div>
        ) : (
          memorials.map((m) => (
            <article
              key={m.id}
              className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-4 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-indigo-900 bg-indigo-50 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.photoUrl || BRAND.directorPhoto}
                    alt={m.petName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h2 className="text-base font-black text-stone-950">
                      🌟 {m.petName}
                    </h2>
                    <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900">
                      {m.breed} · {m.personality}
                    </span>
                  </div>
                  {(m.birthYear || m.passedDate) && (
                    <p className="text-[11px] font-bold text-stone-500 mt-0.5">
                      {m.birthYear || "?"} — {m.passedDate || "彩虹橋"}
                    </p>
                  )}
                  <p className="text-xs font-bold text-indigo-700 mt-0.5 truncate">
                    最愛：{m.favoriteThing}
                  </p>
                </div>
              </div>

              {m.story && (
                <p className="text-xs font-medium text-stone-700 leading-relaxed bg-[#FAF6F0] rounded-2xl p-3 border border-stone-200 whitespace-pre-line">
                  {m.story}
                </p>
              )}

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleBlessing(m.id, "CANDLE")}
                  className="btn-3d-sm bg-amber-100 text-stone-950 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1"
                >
                  <Flame className="w-3.5 h-3.5 text-orange-600" />
                  點蠟燭 {m.candleCount}
                </button>
                <button
                  onClick={() => handleBlessing(m.id, "TREAT")}
                  className="btn-3d-sm bg-rose-100 text-stone-950 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1"
                >
                  <Bone className="w-3.5 h-3.5 text-rose-600" />
                  送零食 {m.treatCount}
                </button>
                <button
                  onClick={() => setActiveMemorial(m)}
                  className="btn-3d-sm bg-indigo-300 text-stone-950 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1"
                >
                  <MessageCircleHeart className="w-3.5 h-3.5" />
                  跟牠說話
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {/* 台灣寵物善終禮儀安心指南 */}
      <section className="bg-white rounded-3xl border-2 border-stone-900 p-4 space-y-2.5">
        <h2 className="text-sm font-black text-stone-950 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-indigo-700" />
          🕊️ 台灣寵物禮儀與善終安心指南
        </h2>
        <ul className="text-xs font-medium text-stone-700 space-y-1.5 leading-relaxed list-disc pl-4">
          <li>
            <strong>黃金 8 小時安頓</strong>：先以乾淨毛巾鋪墊，將毛孩置於陰涼通風處或開冷氣，可放冰寶於腹部周圍保溫降溫，並溫柔對牠說聲謝謝。
          </li>
          <li>
            <strong>合法禮儀業者挑選</strong>：確認是否提供「透明報價單」、可否全程陪同「個別火化」或選擇「團體火化／環保樹葬／盆葬」，避免當下被強迫推銷高價方案。
          </li>
          <li>
            <strong>留存紀念</strong>：火化前可剪一小撮毛髮或蓋下肉球印，並把最喜歡的照片上傳到這裡，讓牠永遠留在你的身邊。
          </li>
        </ul>
      </section>

      <SiteFooter />

      {/* 跟毛孩數位對話視窗 */}
      {activeMemorial && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4">
          <div className="bg-[#FAF6F0] w-full max-w-md h-[84vh] rounded-3xl border-2 border-stone-900 shadow-[0_8px_0_0_#1c1917] flex flex-col overflow-hidden">
            <div className="bg-indigo-950 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-20 h-20 rounded-full overflow-hidden border-[3px] border-amber-300 shrink-0 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeMemorial.photoUrl || BRAND.directorPhoto}
                    alt={activeMemorial.petName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="text-sm font-black">
                    🌟 {activeMemorial.petName}（雲端彩虹橋）
                  </div>
                  <div className="text-[11px] text-indigo-200">
                    {activeMemorial.personality} · 最愛 {activeMemorial.favoriteThing}
                  </div>
                </div>
              </div>
              <button onClick={() => setActiveMemorial(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {activeMemorial.messages.map((msg) => {
                const isPet = msg.role === "PET";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isPet ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed border-2 ${
                        isPet
                          ? "bg-white border-indigo-200 text-stone-900 font-bold"
                          : "bg-amber-200 border-stone-900 text-stone-950 font-bold"
                      }`}
                    >
                      <div className="text-[10px] opacity-70 mb-0.5">
                        {isPet ? `🐾 ${activeMemorial.petName}` : msg.senderName}
                      </div>
                      {msg.content}
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSendChat}
              className="p-3 bg-white border-t-2 border-stone-200 flex gap-2"
            >
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`對 ${activeMemorial.petName} 說說話（例如：今天好想你…）`}
                className="flex-1 rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-bold bg-[#FAF6F0] focus:border-stone-900 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !chatInput.trim()}
                className="btn-3d-sm bg-indigo-300 text-stone-950 px-3.5 rounded-xl text-xs font-black disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 建立彩虹橋紀念屋彈窗 */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-stone-950/65 flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border-2 border-stone-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-stone-950">
                🌈 建立彩虹橋數位永生紀念屋
              </h3>
              <button onClick={() => setShowCreate(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <ImageUploader
                value={photoUrl}
                onChange={setPhotoUrl}
                label="毛孩最可愛的照片"
                aspectClass="h-36"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="毛孩名字 *"
                  className="rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                />
                <input
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  placeholder="品種（黃金獵犬/米克斯）"
                  className="rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  placeholder="出生年份（如 2012）"
                  className="rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-bold bg-[#FAF6F0]"
                />
                <input
                  value={passedDate}
                  onChange={(e) => setPassedDate(e.target.value)}
                  placeholder="當小天使日期（如 2025/08）"
                  className="rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-bold bg-[#FAF6F0]"
                />
              </div>
              <div>
                <label className="text-xs font-black text-stone-800">毛孩的個性（決定數位對話語氣）</label>
                <select
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value)}
                  className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-bold bg-[#FAF6F0]"
                >
                  {PET_PERSONALITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <input
                value={favoriteThing}
                onChange={(e) => setFavoriteThing(e.target.value)}
                placeholder="牠最愛的零食、玩具或散步地點"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-medium bg-[#FAF6F0]"
              />
              <input
                value={catchphrase}
                onChange={(e) => setCatchphrase(e.target.value)}
                placeholder="專屬口頭禪（如：汪！我一直都在你身邊喔）"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-medium bg-[#FAF6F0]"
              />
              <textarea
                rows={3}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="寫下你最想記住的牠與你們的故事…"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-medium bg-[#FAF6F0]"
              />
              <button
                type="submit"
                disabled={creating}
                className="btn-3d w-full bg-indigo-300 text-stone-950 py-3 rounded-2xl text-sm font-black"
              >
                {creating ? "點亮星空中…" : "建立彩虹橋紀念屋 🌟"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
