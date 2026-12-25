"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  LogOut,
  PawPrint,
  HeartHandshake,
  Sparkles,
  Camera,
} from "lucide-react";
import { BRAND, TAIWAN_DISTRICTS } from "@/lib/petConstants";
import { ImageUploader } from "@/components/ImageUploader";
import { SiteFooter } from "@/components/SiteFooter";
import { LoginPromptModal } from "@/components/LoginPromptModal";
import { PageVisualHero } from "@/components/PageVisualHero";

const CITIES = Object.keys(TAIWAN_DISTRICTS);

interface ProfileUser {
  id: string;
  displayName: string;
  email: string | null;
  image?: string | null;
  provider?: string;
  city: string;
  district: string;
  isVerifiedKeeper: boolean;
  keeperStatus: string;
  keeperDistricts: string;
  keeperExperience: string;
  keeperHelpCount: number;
}

interface MyPetItem {
  id: string;
  name: string;
  breed: string;
  avatarUrl: string;
  allowLobbyChat?: boolean;
}

export default function ProfilePage() {
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [myPets, setMyPets] = useState<MyPetItem[]>([]);
  const [isGuest, setIsGuest] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // 個人大頭貼編輯狀態
  const [editingAvatar, setEditingAvatar] = useState(false);
  const [avatarDraft, setAvatarDraft] = useState("");
  const [nameDraft, setNameDraft] = useState("");
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState("");

  // 毛孩大頭貼與大廳互動設定狀態
  const [editingPet, setEditingPet] = useState<MyPetItem | null>(null);
  const [petAvatarDraft, setPetAvatarDraft] = useState("");
  const [petAllowLobbyDraft, setPetAllowLobbyDraft] = useState(true);
  const [savingPetAvatar, setSavingPetAvatar] = useState(false);

  const [city, setCity] = useState("台北市");
  const [district, setDistrict] = useState("大安區");
  const [keeperDistricts, setKeeperDistricts] = useState("大安區、信義區");
  const [keeperExperience, setKeeperExperience] = useState("");
  const [keeperProofImage, setKeeperProofImage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, petsRes] = await Promise.all([
        fetch("/api/keeper/apply", { cache: "no-store" }),
        fetch("/api/pets", { cache: "no-store" }),
      ]);
      if (res.ok) {
        const d = await res.json();
        if (d.isLoggedIn && d.user) {
          setUser(d.user);
          setAvatarDraft(d.user.image || BRAND.logoPhoto);
          setNameDraft(d.user.displayName || "");
          setIsGuest(Boolean(d.isGuest || d.user.provider === "guest"));
          setCity(d.user.city || "台北市");
          setDistrict(d.user.district || TAIWAN_DISTRICTS[d.user.city || "台北市"]?.[0] || "");
          if (d.user.keeperDistricts) setKeeperDistricts(d.user.keeperDistricts);
          if (d.user.keeperExperience) setKeeperExperience(d.user.keeperExperience);
        }
      }
      if (petsRes.ok) {
        const pd = await petsRes.json();
        setMyPets(pd.myPets || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSaveMyAvatar(useLogo?: boolean) {
    setSavingAvatar(true);
    setAvatarMsg("");
    try {
      const nextImg = useLogo ? BRAND.logoPhoto : avatarDraft || BRAND.logoPhoto;
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: nextImg,
          displayName: nameDraft.trim() || undefined,
        }),
      });
      if (res.ok) {
        setAvatarDraft(nextImg);
        setAvatarMsg("✅ 已更新你的大頭貼與暱稱！");
        setEditingAvatar(false);
        load();
      }
    } finally {
      setSavingAvatar(false);
    }
  }

  async function handleSavePetAvatar(useLogo?: boolean) {
    if (!editingPet) return;
    setSavingPetAvatar(true);
    try {
      const nextImg = useLogo ? BRAND.logoPhoto : petAvatarDraft || BRAND.logoPhoto;
      const res = await fetch(`/api/pets/${editingPet.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatarUrl: nextImg,
          allowLobbyChat: petAllowLobbyDraft,
        }),
      });
      if (res.ok) {
        setEditingPet(null);
        load();
      }
    } finally {
      setSavingPetAvatar(false);
    }
  }

  async function handleApplyKeeper(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");
    try {
      const res = await fetch("/api/keeper/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city,
          district,
          keeperDistricts,
          keeperExperience,
          keeperProofImage,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(d.error || "送出失敗");
        return;
      }
      setMessage("✅ 已送出認證良人申請！站長馬吉審核通過後就會亮起 🏅 徽章。");
      load();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="p-6 text-center text-sm font-bold text-stone-500">
        載入飼主個人專頁中…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="px-4 pt-10 pb-10 space-y-4 text-center">
        <div className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_5px_0_0_#1c1917] p-6 space-y-4">
          <div className="text-4xl">🐾</div>
          <h1 className="text-lg font-black text-stone-950">
            登入台灣寵物終身陪伴總站
          </h1>
          <p className="text-xs font-bold text-stone-600 leading-relaxed">
            免註冊也能先領取「🐾 訪客通行證」體驗建毛孩、發 SOS 與彩虹橋；登入 Google 或 LINE 則可解鎖到府照顧與「🏅 認證良人」！
          </p>
          <Link
            href="/login"
            className="btn-3d inline-block w-full bg-amber-300 text-stone-950 py-3 rounded-2xl text-sm font-black"
          >
            領取訪客通行證 ／ 正式登入 🐾
          </Link>
        </div>
        <SiteFooter />
      </main>
    );
  }

  return (
    <main className="min-h-screen px-3.5 pt-4 pb-10 space-y-4">
      <PageVisualHero
        compact
        imageSrc="/rooms/director.jpg"
        imageAlt="飼主個人中心與認證良人插畫"
        badge="🐾 飼主個人中心"
        title="我的毛孩名片・認證良人專區"
        description="管理你與毛孩的大頭貼、開啟大廳 AI 迎賓互動，並申請「認證良人」徽章幫鄰居照顧毛孩！"
        accentClass="from-amber-50 via-[#FAF8F3] to-emerald-50/60"
        badgeClass="bg-amber-200 text-stone-900"
      />

      {/* 飼主身分卡片（含更換個人大頭貼與一鍵套用 Logo） */}
      <section className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setEditingAvatar((v) => !v)}
              className="relative w-32 h-32 rounded-full overflow-hidden border-[3px] border-stone-900 shadow-[0_4px_0_0_#1c1917] bg-white shrink-0 group"
              title="點此更換個人大頭貼"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={user.image || BRAND.logoPhoto}
                alt={user.displayName}
                className="w-full h-full object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 bg-stone-950/75 text-white text-[9px] font-black py-0.5 text-center">
                換頭貼
              </span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-lg font-black text-stone-950 truncate">
                  {user.displayName}
                </h1>
                {isGuest ? (
                  <span className="text-xs font-black bg-amber-200 text-stone-950 px-2.5 py-0.5 rounded-full border border-stone-900">
                    🐾 Lv.1 訪客通行證
                  </span>
                ) : user.isVerifiedKeeper ? (
                  <span className="text-xs font-black bg-amber-300 text-stone-950 px-2.5 py-0.5 rounded-full border border-stone-900">
                    🏅 認證良人
                  </span>
                ) : (
                  <span className="text-xs font-black bg-emerald-200 text-stone-950 px-2.5 py-0.5 rounded-full border border-stone-900">
                    ✅ Lv.2 正式飼主
                  </span>
                )}
              </div>
              <p className="text-xs font-bold text-stone-500 mt-0.5">
                {user.city}
                {user.district} · 已協助 {user.keeperHelpCount} 次毛孩互助
              </p>
              <button
                type="button"
                onClick={() => setEditingAvatar((v) => !v)}
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-black text-orange-700 hover:underline"
              >
                <Camera className="w-3.5 h-3.5" />
                {editingAvatar ? "收起頭貼設定" : "更換我的大頭貼／暱稱"}
              </button>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-xs font-black text-stone-500 hover:text-rose-600 inline-flex items-center gap-1 shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            登出
          </button>
        </div>

        {avatarMsg && (
          <p className="text-xs font-black text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2">
            {avatarMsg}
          </p>
        )}

        {editingAvatar && (
          <div className="bg-[#FAF6F0] rounded-2xl border-2 border-stone-900 p-3.5 space-y-3">
            <ImageUploader
              value={avatarDraft === BRAND.logoPhoto ? "" : avatarDraft}
              onChange={(val) => setAvatarDraft(val || BRAND.logoPhoto)}
              label="上傳你的個人大頭貼（選填，不想上傳可直接用總站 Logo）"
              aspectClass="h-32"
            />
            <div>
              <label className="text-xs font-black text-stone-800">顯示暱稱</label>
              <input
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                maxLength={24}
                placeholder="輸入想顯示的飼主暱稱"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-white mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={savingAvatar}
                onClick={() => handleSaveMyAvatar(true)}
                className="btn-3d-sm bg-white text-stone-950 py-2 px-2.5 rounded-xl text-xs font-black"
              >
                🐾 用總站 Logo 取代
              </button>
              <button
                type="button"
                disabled={savingAvatar}
                onClick={() => handleSaveMyAvatar(false)}
                className="btn-3d-sm bg-amber-300 text-stone-950 py-2 px-2.5 rounded-xl text-xs font-black"
              >
                {savingAvatar ? "儲存中…" : "✅ 儲存頭貼與暱稱"}
              </button>
            </div>
          </div>
        )}

        {/* 我的毛孩大頭貼快速管理 */}
        {myPets.length > 0 && (
          <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-3 space-y-2">
            <div className="text-xs font-black text-stone-900">
              🐶 我的毛孩大頭貼（點毛孩可隨時更換照片或改用 Logo）
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {myPets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setEditingPet(p);
                    setPetAvatarDraft(p.avatarUrl || BRAND.logoPhoto);
                    setPetAllowLobbyDraft(p.allowLobbyChat ?? true);
                  }}
                  className="flex items-center gap-2 bg-white border-2 border-stone-900 rounded-2xl px-2.5 py-1.5 shrink-0 hover:bg-amber-100 transition"
                >
                  <div className="w-[72px] h-[72px] rounded-full overflow-hidden border-2 border-stone-900 bg-white shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.avatarUrl || BRAND.logoPhoto}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-black text-stone-950">{p.name}</div>
                    <div className="text-[10px] font-bold text-orange-700">📷 換頭貼</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 pt-1">
          <Link
            href="/pets"
            className="btn-3d-sm bg-amber-100 text-stone-950 py-2 rounded-2xl text-xs font-black text-center"
          >
            <PawPrint className="w-4 h-4 mx-auto mb-0.5 text-amber-700" />
            我的毛孩
          </Link>
          <Link
            href="/care/new"
            className="btn-3d-sm bg-orange-200 text-stone-950 py-2 rounded-2xl text-xs font-black text-center"
          >
            <HeartHandshake className="w-4 h-4 mx-auto mb-0.5 text-orange-700" />
            發起互助
          </Link>
          <Link
            href="/memorial"
            className="btn-3d-sm bg-indigo-100 text-stone-950 py-2 rounded-2xl text-xs font-black text-center"
          >
            <Sparkles className="w-4 h-4 mx-auto mb-0.5 text-indigo-700" />
            彩虹橋
          </Link>
        </div>
      </section>

      {/* Lv.1 訪客無痛升級正式帳號卡片 */}
      {isGuest && (
        <section className="bg-emerald-50 rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-black text-stone-950">
              ✨ 升級正式飼主帳號（資料全保留）
            </h2>
            <span className="text-[10px] font-black bg-emerald-300 text-stone-950 px-2 py-0.5 rounded-full border border-stone-900">
              免費 10 秒
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-black">
            <div className="bg-white/70 border border-stone-300 rounded-xl py-1.5 text-stone-500">
              Lv.0 純瀏覽
            </div>
            <div className="bg-amber-200 border-2 border-stone-900 rounded-xl py-1.5 text-stone-950">
              🐾 Lv.1 訪客（目前）
            </div>
            <div className="bg-white border border-emerald-400 rounded-xl py-1.5 text-emerald-800">
              🏅 Lv.2 正式/良人
            </div>
          </div>
          <p className="text-xs font-bold text-stone-700 leading-relaxed">
            升級綁定 Google／LINE 後，你目前建立的<strong>毛孩檔案、每日一照、SOS 貼文與彩虹橋紀念館都會自動合併保留</strong>，同時解鎖「查看門牌」、「報名到府照顧」與「申請🏅認證良人」！
          </p>
          <button
            onClick={() => setUpgradeModalOpen(true)}
            className="btn-3d w-full bg-emerald-400 text-stone-950 py-3 rounded-2xl text-sm font-black"
          >
            立即升級綁定正式帳號 🚀
          </button>
        </section>
      )}

      {/* 認證良人專區 */}
      <section className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-stone-950 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            申請「🏅 認證良人」徽章
          </h2>
          {user.keeperStatus === "APPROVED" ? (
            <span className="text-xs font-black text-emerald-700 inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> 已通過
            </span>
          ) : user.keeperStatus === "PENDING" ? (
            <span className="text-xs font-black text-amber-700 inline-flex items-center gap-1">
              <Clock className="w-4 h-4" /> 審核中
            </span>
          ) : null}
        </div>

        <p className="text-xs font-medium text-stone-600 leading-relaxed">
          到府幫忙遛狗、餵食或陪看醫生需要高度信任！通過站長馬吉審核成為「認證良人」後，頭像旁將顯示專屬徽章，可接取飼主指定「僅限認證良人」的到府照顧任務。
        </p>

        {isGuest ? (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-center space-y-2.5">
            <p className="text-xs font-black text-stone-800">
              🔒 為確保毛孩與飼主居家安全，申請「🏅 認證良人」需先升級綁定正式帳號。
            </p>
            <button
              type="button"
              onClick={() => setUpgradeModalOpen(true)}
              className="btn-3d-sm bg-emerald-300 text-stone-950 px-4 py-2 rounded-xl text-xs font-black"
            >
              點此升級並申請認證良人
            </button>
          </div>
        ) : (
        <form onSubmit={handleApplyKeeper} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-black text-stone-800">常駐縣市</label>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setDistrict(TAIWAN_DISTRICTS[e.target.value]?.[0] || "");
                }}
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-bold bg-[#FAF6F0]"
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
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-bold bg-[#FAF6F0]"
              >
                {(TAIWAN_DISTRICTS[city] || []).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-stone-800">
              可就近協助的行政區 *
            </label>
            <input
              required
              value={keeperDistricts}
              onChange={(e) => setKeeperDistricts(e.target.value)}
              placeholder="例如：大安區、信義區、松山區"
              className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
            />
          </div>

          <div>
            <label className="text-xs font-black text-stone-800">
              飼養毛孩經驗與照護專長 *
            </label>
            <textarea
              required
              rows={3}
              value={keeperExperience}
              onChange={(e) => setKeeperExperience(e.target.value)}
              placeholder="例如：養黃金獵犬 8 年，熟悉大型犬牽繩、餵藥與高齡犬照護，平日晚上與週末皆可支援！"
              className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0]"
            />
          </div>

          <ImageUploader
            value={keeperProofImage}
            onChange={setKeeperProofImage}
            label="上傳與自家毛孩合照或良民證／寵物保母佐證（僅站長馬吉審核可見）"
            aspectClass="h-32"
          />

          {message && (
            <p className="text-xs font-black text-emerald-800 bg-emerald-50 p-2.5 rounded-xl border border-emerald-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-3d w-full bg-emerald-300 text-stone-950 py-3 rounded-2xl text-sm font-black disabled:opacity-50"
          >
            {submitting
              ? "送出中…"
              : user.isVerifiedKeeper
              ? "更新認證良人資料"
              : "送出認證良人申請 🏅"}
          </button>
        </form>
        )}
      </section>

      {/* 更換毛孩大頭貼彈窗 */}
      {editingPet && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
          onClick={() => setEditingPet(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border-2 border-stone-900 p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-stone-950">
              📷 更換「{editingPet.name}」的大頭貼
            </h3>
            <ImageUploader
              value={petAvatarDraft === BRAND.logoPhoto ? "" : petAvatarDraft}
              onChange={(val) => setPetAvatarDraft(val || BRAND.logoPhoto)}
              label="上傳毛孩新照片（選填，不想上傳可用總站 Logo）"
              aspectClass="h-36"
            />
            <label className="flex items-center gap-2 text-xs font-bold text-stone-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={petAllowLobbyDraft}
                onChange={(e) => setPetAllowLobbyDraft(e.target.checked)}
                className="accent-orange-500"
              />
              🏡 允許鄰居在首頁大廳跟「{editingPet.name}」打招呼＆摸頭
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={savingPetAvatar}
                onClick={() => handleSavePetAvatar(true)}
                className="btn-3d-sm bg-white text-stone-950 py-2.5 rounded-2xl text-xs font-black"
              >
                🐾 用總站 Logo 取代
              </button>
              <button
                type="button"
                disabled={savingPetAvatar}
                onClick={() => handleSavePetAvatar(false)}
                className="btn-3d-sm bg-amber-300 text-stone-950 py-2.5 rounded-2xl text-xs font-black"
              >
                {savingPetAvatar ? "儲存中…" : "✅ 儲存毛孩頭貼"}
              </button>
            </div>
          </div>
        </div>
      )}

      <LoginPromptModal
        open={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        upgradeOnly={true}
        currentGuestId={user.id}
        callbackUrl="/profile"
      />

      <SiteFooter />
    </main>
  );
}
