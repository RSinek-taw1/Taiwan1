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

const CITIES = Object.keys(TAIWAN_DISTRICTS);

interface ProfileUser {
  id: string;
  displayName: string;
  email: string | null;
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
            使用 Google 或 LINE 登入後，即可發布同區互助、申請成為「🏅 認證良人」、建立毛孩每日一照與彩虹橋紀念屋！
          </p>
          <Link
            href="/login"
            className="btn-3d inline-block w-full bg-orange-400 text-stone-950 py-3 rounded-2xl text-sm font-black"
          >
            前往 Google / LINE 登入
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
              {user.isVerifiedKeeper && (
                <span className="text-xs font-black bg-amber-300 text-stone-950 px-2.5 py-0.5 rounded-full border border-stone-900">
                  🏅 認證良人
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
      </section>

      <SiteFooter />
    </main>
  );
}
