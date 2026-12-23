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
} from "lucide-react";
import { TAIWAN_DISTRICTS } from "@/lib/petConstants";
import { ImageUploader } from "@/components/ImageUploader";
import { SiteFooter } from "@/components/SiteFooter";
import { LoginPromptModal } from "@/components/LoginPromptModal";

const CITIES = Object.keys(TAIWAN_DISTRICTS);

interface ProfileUser {
  id: string;
  displayName: string;
  email: string | null;
  provider?: string;
  city: string;
  district: string;
  isVerifiedKeeper: boolean;
  keeperStatus: string;
  keeperDistricts: string;
  keeperExperience: string;
  keeperHelpCount: number;
}

export default function ProfilePage() {
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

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
      const res = await fetch("/api/keeper/apply", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        if (d.isLoggedIn && d.user) {
          setUser(d.user);
          setIsGuest(Boolean(d.isGuest || d.user.provider === "guest"));
          setCity(d.user.city || "台北市");
          setDistrict(d.user.district || TAIWAN_DISTRICTS[d.user.city || "台北市"]?.[0] || "");
          if (d.user.keeperDistricts) setKeeperDistricts(d.user.keeperDistricts);
          if (d.user.keeperExperience) setKeeperExperience(d.user.keeperExperience);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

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
      {/* 飼主身分卡片 */}
      <section className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="text-lg font-black text-stone-950">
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
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-xs font-black text-stone-500 hover:text-rose-600 inline-flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            登出
          </button>
        </div>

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
