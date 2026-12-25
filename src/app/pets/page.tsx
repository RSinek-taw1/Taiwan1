"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Camera, Heart, Plus, Sparkles, Scale, X, PawPrint } from "lucide-react";
import { ImageUploader } from "@/components/ImageUploader";
import { SiteFooter } from "@/components/SiteFooter";
import { BRAND, TAIWAN_DISTRICTS } from "@/lib/petConstants";

const LocationPinPicker = dynamic(
  () => import("@/components/LocationPinPicker").then((m) => m.LocationPinPicker),
  { ssr: false }
);

const CITIES = Object.keys(TAIWAN_DISTRICTS);

interface PetItem {
  id: string;
  name: string;
  breed: string;
  gender: string;
  birthDate: string;
  weightKg: number | null;
  avatarUrl: string;
  personality: string;
  vetName: string;
  owner: {
    displayName: string;
    city: string;
    district: string;
    isVerifiedKeeper: boolean;
  };
  _count: { diaryEntries: number };
}

interface DiaryEntry {
  id: string;
  photoUrl: string;
  caption: string;
  mood: string;
  stageTag: string;
  weightKg: number | null;
  likesCount: number;
  createdAt: string;
  pet: {
    id: string;
    name: string;
    breed: string;
    avatarUrl: string;
    birthDate: string;
  };
  author: {
    displayName: string;
    city: string;
    district: string;
  };
}

const STAGE_TAGS = ["全部", "幼犬成長", "成犬日常", "高齡變化", "健康觀察"];
const MOODS = ["日常開心", "散步放風", "撒嬌討拍", "吃飯睡翻", "健檢看醫", "高齡陪伴"];

export default function PetsDiaryPage() {
  const [pets, setPets] = useState<PetItem[]>([]);
  const [myPets, setMyPets] = useState<PetItem[]>([]);
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedPetId, setSelectedPetId] = useState("");
  const [selectedStage, setSelectedStage] = useState("全部");
  const [loading, setLoading] = useState(true);

  const [showAddPet, setShowAddPet] = useState(false);
  const [showAddDiary, setShowAddDiary] = useState(false);

  // 新增毛孩表單
  const [petName, setPetName] = useState("");
  const [petSpecies, setPetSpecies] = useState("DOG");
  const [petBreed, setPetBreed] = useState("黃金獵犬");
  const [petAllowLobby, setPetAllowLobby] = useState(true);
  const [petBirth, setPetBirth] = useState("");
  const [petWeight, setPetWeight] = useState("");
  const [petPersonality, setPetPersonality] = useState("");
  const [petVet, setPetVet] = useState("");
  const [petAvatar, setPetAvatar] = useState("");
  const [petCity, setPetCity] = useState("台北市");
  const [petDistrict, setPetDistrict] = useState("大安區");
  const [petNeighborhood, setPetNeighborhood] = useState("");
  const [petCoords, setPetCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [savingPet, setSavingPet] = useState(false);

  // 每日一照表單
  const [diaryPetId, setDiaryPetId] = useState("");
  const [diaryPhoto, setDiaryPhoto] = useState("");
  const [diaryCaption, setDiaryCaption] = useState("");
  const [diaryMood, setDiaryMood] = useState("日常開心");
  const [diaryStage, setDiaryStage] = useState("成犬日常");
  const [diaryWeight, setDiaryWeight] = useState("");
  const [savingDiary, setSavingDiary] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [petsRes, diaryRes] = await Promise.all([
        fetch("/api/pets", { cache: "no-store" }),
        fetch(
          `/api/pets/diary?petId=${encodeURIComponent(selectedPetId)}&stage=${encodeURIComponent(
            selectedStage === "全部" ? "ALL" : selectedStage
          )}`,
          { cache: "no-store" }
        ),
      ]);
      const pData = await petsRes.json();
      const dData = await diaryRes.json();
      setPets(pData.pets || []);
      setMyPets(pData.myPets || []);
      setIsLoggedIn(Boolean(pData.isLoggedIn));
      if (!diaryPetId && pData.myPets?.[0]?.id) {
        setDiaryPetId(pData.myPets[0].id);
      }
      setEntries(dData.entries || []);
    } finally {
      setLoading(false);
    }
  }, [selectedPetId, selectedStage, diaryPetId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleCreatePet(e: React.FormEvent) {
    e.preventDefault();
    if (!petName.trim()) return;
    setSavingPet(true);
    try {
      const res = await fetch("/api/pets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: petName.trim(),
          species: petSpecies,
          breed: petBreed.trim() || "米克斯",
          birthDate: petBirth,
          weightKg: petWeight ? Number(petWeight) : null,
          personality: petPersonality.trim(),
          vetName: petVet.trim(),
          avatarUrl: petAvatar,
          city: petCity,
          district: petDistrict,
          neighborhood: petNeighborhood.trim(),
          approxLat: petCoords?.lat ?? null,
          approxLng: petCoords?.lng ?? null,
          allowLobbyChat: petAllowLobby,
        }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (res.ok) {
        setShowAddPet(false);
        setPetName("");
        setPetAvatar("");
        setPetPersonality("");
        loadAll();
      }
    } finally {
      setSavingPet(false);
    }
  }

  async function handleCreateDiary(e: React.FormEvent) {
    e.preventDefault();
    if (!diaryPetId || !diaryCaption.trim()) return;
    setSavingDiary(true);
    try {
      const res = await fetch("/api/pets/diary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          petId: diaryPetId,
          photoUrl: diaryPhoto,
          caption: diaryCaption.trim(),
          mood: diaryMood,
          stageTag: diaryStage,
          weightKg: diaryWeight ? Number(diaryWeight) : null,
        }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (res.ok) {
        setShowAddDiary(false);
        setDiaryPhoto("");
        setDiaryCaption("");
        setDiaryWeight("");
        loadAll();
      }
    } finally {
      setSavingDiary(false);
    }
  }

  async function handleLike(id: string) {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, likesCount: e.likesCount + 1 } : e))
    );
    await fetch("/api/pets/diary", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  }

  return (
    <main className="min-h-screen px-3.5 pt-4 pb-10 space-y-4">
      {/* 標題與雙動作鍵（搭配台灣鄰里遛狗繪本橫幅） */}
      <header className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] overflow-hidden">
        <div className="relative h-36 w-full overflow-hidden border-b-2 border-stone-900/15 bg-[#f6e8d2]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/banners/neighborhood-care.jpg"
            alt="台灣社區鄰里毛孩散步互助繪本插畫"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent" />
          <span className="absolute bottom-2.5 left-3 text-[11px] font-black text-amber-100 drop-shadow-sm">
            📸 記錄毛孩每一天的成長、撒嬌與鄰里日常
          </span>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-black text-stone-950 flex items-center gap-1.5">
                <PawPrint className="w-5 h-5 text-amber-600" />
                毛孩群組 ＆ 每日一照
              </h1>
              <p className="text-xs font-bold text-stone-600 mt-0.5">
                幫家裡寶貝建立檔案，每天一張照片記錄成長與老化變化 💛
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                if (!isLoggedIn) {
                  window.location.href = "/login";
                  return;
                }
                setShowAddPet(true);
              }}
              className="btn-3d-sm bg-amber-300 text-stone-950 py-2.5 rounded-2xl text-xs font-black flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              建立我家毛孩檔案
            </button>
            <button
              onClick={() => {
                if (!isLoggedIn) {
                  window.location.href = "/login";
                  return;
                }
                if (myPets.length === 0) {
                  setShowAddPet(true);
                  return;
                }
                setDiaryPetId(myPets[0].id);
                setShowAddDiary(true);
              }}
              className="btn-3d-sm bg-orange-400 text-stone-950 py-2.5 rounded-2xl text-xs font-black flex items-center justify-center gap-1"
            >
              <Camera className="w-4 h-4" />
              發布今日一照
            </button>
          </div>
        </div>
      </header>

      {/* 毛孩頭像群組橫滑列 */}
      <section className="space-y-2">
        <div className="text-xs font-black text-stone-800 px-1 flex items-center justify-between">
          <span>🐶 全台毛孩群組（點頭像看牠的專屬成長時間軸）</span>
          {selectedPetId && (
            <button
              onClick={() => setSelectedPetId("")}
              className="text-orange-700 underline"
            >
              看全部毛孩
            </button>
          )}
        </div>
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
          {pets.length === 0 ? (
            <div className="text-xs font-bold text-stone-500 px-2 py-3">
              還沒有毛孩入駐，快來成為第一位秀出寶貝的飼主！
            </div>
          ) : (
            pets.map((p) => {
              const active = selectedPetId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPetId(active ? "" : p.id)}
                  className={`flex flex-col items-center gap-1.5 shrink-0 w-32 p-2.5 rounded-3xl border-2 transition ${
                    active
                      ? "bg-amber-200 border-stone-900 shadow-[0_3px_0_0_#1c1917]"
                      : "bg-white border-stone-200"
                  }`}
                >
                  <div className="w-24 h-24 rounded-full overflow-hidden border-[3px] border-stone-900 bg-amber-50 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.avatarUrl || BRAND.logoPhoto}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs font-black text-stone-950 truncate w-full text-center">
                    {p.name}
                  </span>
                  <span className="text-[10px] font-bold text-stone-500 truncate w-full text-center">
                    {p.breed}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* 成長 / 老化階段篩選 */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {STAGE_TAGS.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedStage(tag)}
            className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 shrink-0 ${
              selectedStage === tag
                ? "bg-stone-900 text-white border-stone-900"
                : "bg-white text-stone-800 border-stone-300"
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* 每日一照時間軸牆 */}
      <section className="space-y-3.5">
        {loading ? (
          <div className="bg-white rounded-3xl border-2 border-stone-200 p-8 text-center text-sm font-bold text-stone-500">
            載入毛孩每日一照中…
          </div>
        ) : entries.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-stone-900 p-6 text-center space-y-2">
            <div className="text-3xl">📸</div>
            <p className="text-sm font-black text-stone-900">
              還沒有每日一照紀錄
            </p>
            <p className="text-xs font-medium text-stone-500">
              每天一張照片，幾年回頭看就是最珍貴的毛孩成長與高齡陪伴回憶錄！
            </p>
          </div>
        ) : (
          entries.map((entry) => (
            <article
              key={entry.id}
              className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-[3px] border-stone-900 bg-amber-100 shrink-0 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={entry.pet.avatarUrl || BRAND.directorPhoto}
                      alt={entry.pet.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-black text-stone-950">
                      {entry.pet.name}{" "}
                      <span className="text-xs font-bold text-stone-500">
                        · {entry.pet.breed}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-stone-500">
                      {entry.author.city}
                      {entry.author.district} ·{" "}
                      {new Date(entry.createdAt).toLocaleDateString("zh-TW")}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-200 text-stone-950 border border-stone-900">
                  {entry.stageTag}
                </span>
              </div>

              {entry.photoUrl && (
                <div className="bg-stone-100 max-h-80 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={entry.photoUrl}
                    alt={entry.caption}
                    className="w-full max-h-80 object-cover"
                  />
                </div>
              )}

              <div className="p-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
                  <span className="px-2 py-0.5 rounded-lg bg-orange-100 text-orange-900">
                    <Sparkles className="w-3 h-3 inline mr-0.5" />
                    {entry.mood}
                  </span>
                  {entry.weightKg && (
                    <span className="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-900">
                      <Scale className="w-3 h-3 inline mr-0.5" />
                      今日體重 {entry.weightKg} kg
                    </span>
                  )}
                </div>

                <p className="text-sm font-medium text-stone-800 leading-relaxed whitespace-pre-line">
                  {entry.caption}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                  <span className="text-[11px] font-bold text-stone-500">
                    飼主：{entry.author.displayName}
                  </span>
                  <button
                    onClick={() => handleLike(entry.id)}
                    className="btn-3d-sm bg-rose-100 text-rose-800 px-3 py-1 rounded-xl text-xs font-black inline-flex items-center gap-1"
                  >
                    <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                    摸摸頭 {entry.likesCount}
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>

      <SiteFooter />

      {/* 新增毛孩檔案彈窗 */}
      {showAddPet && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border-2 border-stone-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-stone-950">
                🐶 建立我家毛孩專屬檔案
              </h3>
              <button onClick={() => setShowAddPet(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePet} className="space-y-3">
              <ImageUploader
                value={petAvatar === BRAND.logoPhoto ? "" : petAvatar}
                onChange={setPetAvatar}
                label="毛孩大頭貼（選填，不上傳自動使用總站 Logo）"
                aspectClass="h-36"
              />
              <button
                type="button"
                onClick={() => setPetAvatar(BRAND.logoPhoto)}
                className="w-full py-1.5 px-3 rounded-xl border border-stone-300 bg-[#FAF6F0] text-[11px] font-black text-stone-700 hover:bg-amber-100 transition"
              >
                🐾 不想上傳照片？點此直接用總站 Logo 當頭貼
              </button>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-black text-stone-800">毛孩名字 *</label>
                  <input
                    required
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder="例如：豆漿"
                    className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                  />
                </div>
                <div>
                  <label className="text-xs font-black text-stone-800">品種</label>
                  <input
                    value={petBreed}
                    onChange={(e) => setPetBreed(e.target.value)}
                    placeholder="柴犬／米克斯"
                    className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-black text-stone-800">出生年月</label>
                  <input
                    type="month"
                    value={petBirth}
                    onChange={(e) => setPetBirth(e.target.value)}
                    className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                  />
                </div>
                <div>
                  <label className="text-xs font-black text-stone-800">目前體重 (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={petWeight}
                    onChange={(e) => setPetWeight(e.target.value)}
                    placeholder="12.5"
                    className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-black text-stone-800">毛孩物種（會影響大廳 AI 撒嬌語氣）</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "DOG", label: "🐶 狗狗" },
                    { id: "CAT", label: "🐱 貓咪" },
                    { id: "OTHER", label: "🐰 其他" },
                  ].map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setPetSpecies(sp.id)}
                      className={`py-1.5 rounded-xl border-2 text-xs font-black ${
                        petSpecies === sp.id
                          ? "bg-amber-300 border-stone-900 text-stone-950"
                          : "bg-[#FAF6F0] border-stone-300 text-stone-600"
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-black text-stone-800">個性與習慣（可點標籤快速帶入）</label>
                <div className="flex flex-wrap gap-1 my-1">
                  {["貪吃鬼", "黏人精", "傻大個", "傲嬌主子", "溫柔天使", "探險王"].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setPetPersonality((prev) =>
                          prev.includes(tag) ? prev : prev ? `${prev}、${tag}` : tag
                        )
                      }
                      className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 border border-stone-900/20 text-stone-800 hover:bg-amber-200"
                    >
                      +{tag}
                    </button>
                  ))}
                </div>
                <input
                  value={petPersonality}
                  onChange={(e) => setPetPersonality(e.target.value)}
                  placeholder="親人愛吃雞肉乾、怕鞭炮聲"
                  className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0]"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-stone-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={petAllowLobby}
                  onChange={(e) => setPetAllowLobby(e.target.checked)}
                  className="accent-orange-500"
                />
                🏡 允許鄰居在首頁大廳跟牠打招呼＆摸頭（隨時可在個人頁關閉）
              </label>
              <div>
                <label className="text-xs font-black text-stone-800">常去的動物醫院（方便互助時交接）</label>
                <input
                  value={petVet}
                  onChange={(e) => setPetVet(e.target.value)}
                  placeholder="例如：大安區 XX 動物醫院"
                  className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0]"
                />
              </div>

              {/* 平常出沒生活圈（300m 隱私光圈，顯示於首頁毛孩雷達） */}
              <div className="space-y-2 bg-[#FAF6F0] rounded-2xl border border-stone-200 p-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-black text-stone-800">常駐縣市</label>
                    <select
                      value={petCity}
                      onChange={(e) => {
                        setPetCity(e.target.value);
                        setPetDistrict(TAIWAN_DISTRICTS[e.target.value]?.[0] || "");
                        setPetCoords(null);
                      }}
                      className="w-full rounded-xl border-2 border-stone-300 px-2.5 py-1.5 text-xs font-bold bg-white"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-black text-stone-800">常駐行政區</label>
                    <select
                      value={petDistrict}
                      onChange={(e) => {
                        setPetDistrict(e.target.value);
                        setPetCoords(null);
                      }}
                      className="w-full rounded-xl border-2 border-stone-300 px-2.5 py-1.5 text-xs font-bold bg-white"
                    >
                      {(TAIWAN_DISTRICTS[petCity] || []).map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-black text-stone-800">
                    里名或常去公園（不需填門牌）
                  </label>
                  <input
                    value={petNeighborhood}
                    onChange={(e) => setPetNeighborhood(e.target.value)}
                    placeholder="例如：龍安里・大安森林公園周邊"
                    className="w-full rounded-xl border-2 border-stone-300 px-3 py-1.5 text-xs font-bold bg-white"
                  />
                </div>
                <LocationPinPicker
                  city={petCity}
                  district={petDistrict}
                  lat={petCoords?.lat ?? null}
                  lng={petCoords?.lng ?? null}
                  onChange={setPetCoords}
                />
              </div>

              <button
                type="submit"
                disabled={savingPet}
                className="btn-3d w-full bg-amber-300 text-stone-950 py-3 rounded-2xl text-sm font-black"
              >
                {savingPet ? "建立中…" : "完成建立毛孩檔案 🐾"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 發布每日一照彈窗 */}
      {showAddDiary && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border-2 border-stone-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-stone-950">
                📸 發布今日一照（成長/老化紀錄）
              </h3>
              <button onClick={() => setShowAddDiary(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateDiary} className="space-y-3">
              <div>
                <label className="text-xs font-black text-stone-800">選擇毛孩 *</label>
                <select
                  value={diaryPetId}
                  onChange={(e) => setDiaryPetId(e.target.value)}
                  className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                >
                  {myPets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}（{p.breed}）
                    </option>
                  ))}
                </select>
              </div>
              <ImageUploader
                value={diaryPhoto}
                onChange={setDiaryPhoto}
                label="今日毛孩照片"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-black text-stone-800">階段標籤</label>
                  <select
                    value={diaryStage}
                    onChange={(e) => setDiaryStage(e.target.value)}
                    className="w-full rounded-xl border-2 border-stone-300 px-2.5 py-2 text-xs font-bold bg-[#FAF6F0]"
                  >
                    {STAGE_TAGS.filter((t) => t !== "全部").map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black text-stone-800">今日心情</label>
                  <select
                    value={diaryMood}
                    onChange={(e) => setDiaryMood(e.target.value)}
                    className="w-full rounded-xl border-2 border-stone-300 px-2.5 py-2 text-xs font-bold bg-[#FAF6F0]"
                  >
                    {MOODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-black text-stone-800">今日體重紀錄 (kg，選填)</label>
                <input
                  type="number"
                  step="0.1"
                  value={diaryWeight}
                  onChange={(e) => setDiaryWeight(e.target.value)}
                  placeholder="紀錄成長或高齡體重變化"
                  className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                />
              </div>
              <div>
                <label className="text-xs font-black text-stone-800">今天的小故事 *</label>
                <textarea
                  required
                  rows={3}
                  value={diaryCaption}
                  onChange={(e) => setDiaryCaption(e.target.value)}
                  placeholder="今天去公園散步精神很好，嘴巴邊邊又多了一點白毛但還是最可愛！"
                  className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0]"
                />
              </div>
              <button
                type="submit"
                disabled={savingDiary}
                className="btn-3d w-full bg-orange-400 text-stone-950 py-3 rounded-2xl text-sm font-black"
              >
                {savingDiary ? "發布中…" : "發布今日一照 💛"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
