"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { ShieldCheck, X, Sparkles, PawPrint, ArrowUpCircle } from "lucide-react";

interface LoginPromptModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  callbackUrl?: string;
  /** 若為 true，隱藏訪客入口，引導 Lv.1 訪客升級綁定 Google/LINE 正式帳號並保留資料 */
  upgradeOnly?: boolean;
  /** 升級時帶入目前的 guest user ID，供後端無痛合併資料 */
  currentGuestId?: string | null;
}

const GUEST_TOKEN_KEY = "pet_station_guest_token";

function getOrCreateGuestToken(): string {
  if (typeof window === "undefined") return "";
  let token = window.localStorage.getItem(GUEST_TOKEN_KEY) || "";
  if (token.length < 8) {
    token =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().replace(/-/g, "")
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(GUEST_TOKEN_KEY, token);
  }
  return token;
}

export function LoginPromptModal({
  open,
  onClose,
  title,
  subtitle,
  callbackUrl = "/",
  upgradeOnly = false,
  currentGuestId = null,
}: LoginPromptModalProps) {
  const [providers, setProviders] = useState({
    google: false,
    line: false,
    demo: false,
    guest: true,
  });
  const [guestNickname, setGuestNickname] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [agreeWarning, setAgreeWarning] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    fetch("/api/auth-providers")
      .then((r) => r.json())
      .then((data) => setProviders(data))
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  const displayTitle =
    title ||
    (upgradeOnly
      ? "升級正式飼主帳號（資料全保留）"
      : "歡迎來到台灣寵物終身陪伴總站");

  const displaySubtitle =
    subtitle ||
    (upgradeOnly
      ? "為保護全台灣毛孩與居家安全，查看詳細門牌、報名「到府照顧」與申請「🏅認證良人」需綁定正式帳號。升級後你先前的毛孩日記與紀念館都會自動保留！"
      : "免註冊也能先以「🐾 訪客通行證」3 秒開始體驗；或直接用 Google／LINE 登入解鎖到府照顧與認證良人！");

  async function handleGuestEnter() {
    if (!agreedTerms) {
      setAgreeWarning(true);
      return;
    }
    setAgreeWarning(false);
    setErrorMsg("");
    setLoading("guest");
    try {
      const guestToken = getOrCreateGuestToken();
      const res = await signIn("guest", {
        nickname: guestNickname.trim(),
        guestToken,
        redirect: false,
        callbackUrl,
      });
      if (res?.error) {
        setErrorMsg("訪客通行證領取失敗，請稍後再試");
        return;
      }
      window.location.href = callbackUrl || "/";
    } finally {
      setLoading(null);
    }
  }

  async function handleOAuthOrDemo(provider: "google" | "line") {
    if (!agreedTerms) {
      setAgreeWarning(true);
      return;
    }
    setAgreeWarning(false);
    setErrorMsg("");
    setLoading(provider);
    try {
      // 若為 Lv.1 訪客升級，寫入短期 cookie 讓後端 OAuth signIn callback 自動合併資料
      if (currentGuestId && typeof document !== "undefined") {
        document.cookie = `pet_upgrade_guest_id=${encodeURIComponent(
          currentGuestId
        )}; path=/; max-age=600; SameSite=Lax`;
      }

      const isRealConfigured =
        provider === "google" ? providers.google : providers.line;
      if (isRealConfigured) {
        await signIn(provider, { callbackUrl });
      } else if (providers.demo) {
        await signIn("demo", {
          providerLabel: provider,
          nickname:
            guestNickname.trim() ||
            (provider === "line" ? "LINE 體驗飼主" : "Google 體驗飼主"),
          isAnonymous: "false",
          callbackUrl,
        });
      } else {
        setErrorMsg(
          provider === "line"
            ? "LINE 登入即將開通，請先使用 Google 登入或上方「訪客通行證」！"
            : "目前尚未設定此登入方式，請先使用「訪客通行證」體驗！"
        );
      }
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/60 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl border-2 border-stone-900 p-5 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-start justify-between mb-2.5">
          <div className="w-13 h-13 rounded-full overflow-hidden border-2 border-stone-900 bg-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/pet-station-logo.jpg"
              alt="台灣寵物終身陪伴總站 Logo"
              className="w-full h-full object-cover scale-105"
            />
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100"
            aria-label="關閉"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 className="text-lg font-black text-stone-950 flex items-center gap-1.5">
          {upgradeOnly && <ArrowUpCircle className="w-5 h-5 text-emerald-600 shrink-0" />}
          {displayTitle}
        </h2>
        <p className="text-xs font-bold text-stone-600 mt-1 leading-relaxed">
          {displaySubtitle}
        </p>

        {/* Lv.1 訪客通行證快捷入口（非 upgradeOnly 時顯示在最上方） */}
        {!upgradeOnly && providers.guest && (
          <div className="mt-3.5 p-3.5 rounded-2xl bg-amber-50 border-2 border-stone-900 shadow-[0_3px_0_0_#1c1917] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-stone-950 flex items-center gap-1">
                <PawPrint className="w-4 h-4 text-orange-600" />
                免註冊・3 秒領取「訪客通行證」
              </span>
              <span className="text-[10px] font-black bg-amber-300 text-stone-950 px-2 py-0.5 rounded-full border border-stone-900">
                Lv.1 立即玩
              </span>
            </div>

            <input
              type="text"
              value={guestNickname}
              onChange={(e) => setGuestNickname(e.target.value)}
              placeholder="取個暱稱，例如：大安區柴犬爸（留空自動取名）"
              maxLength={20}
              className="w-full px-3 py-2 text-sm font-bold bg-white border-2 border-stone-300 rounded-xl focus:outline-none focus:border-stone-900"
            />

            <button
              type="button"
              disabled={loading !== null}
              onClick={handleGuestEnter}
              className={`btn-3d w-full py-3 px-4 rounded-2xl bg-amber-300 hover:bg-amber-400 text-stone-950 font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60 ${
                !agreedTerms ? "opacity-60" : ""
              }`}
            >
              <Sparkles className="w-4 h-4" />
              {loading === "guest" ? "核發訪客通行證中…" : "🐾 以訪客身分立即進入（免登入）"}
            </button>

            <p className="text-[11px] font-bold text-stone-600 leading-snug">
              ✅ 可建毛孩每日一照、發緊急 SOS、分享醫院／領養、建彩虹橋紀念館
              <br />
              🔒 查看詳細門牌與「報名到府照顧」需使用下方正式登入
            </p>
          </div>
        )}

        {/* 分隔線 */}
        {!upgradeOnly && (
          <div className="my-3.5 flex items-center gap-2 text-[11px] font-black text-stone-500">
            <div className="h-px flex-1 bg-stone-200" />
            <span>或使用正式帳號（Lv.2 解鎖到府照顧 & 🏅認證良人）</span>
            <div className="h-px flex-1 bg-stone-200" />
          </div>
        )}

        {/* 正式帳號登入按鈕 */}
        <div className={`${upgradeOnly ? "mt-4" : ""} space-y-2.5`}>
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => handleOAuthOrDemo("google")}
            className={`btn-3d w-full py-3 px-4 rounded-2xl bg-white hover:bg-stone-50 text-stone-950 font-black text-sm flex items-center justify-center gap-2.5 disabled:opacity-60 ${
              !agreedTerms ? "opacity-60" : ""
            }`}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {loading === "google"
              ? "連線 Google 中…"
              : upgradeOnly
              ? "升級綁定 Google 正式帳號"
              : "使用 Google 帳號登入"}
          </button>

          {(providers.line || providers.demo) && (
            <button
              type="button"
              disabled={loading !== null}
              onClick={() => handleOAuthOrDemo("line")}
              className={`btn-3d w-full py-3 px-4 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-white font-black text-sm flex items-center justify-center gap-2.5 disabled:opacity-60 ${
                !agreedTerms ? "opacity-60" : ""
              }`}
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
              </svg>
              {loading === "line" ? "登入中…" : "使用 LINE 帳號登入"}
            </button>
          )}
        </div>

        {errorMsg && (
          <p className="mt-3 text-xs font-black text-rose-700 bg-rose-50 border border-rose-300 rounded-xl p-2.5">
            {errorMsg}
          </p>
        )}

        {/* 免責聲明勾選 */}
        <div
          className={`mt-3.5 p-3 rounded-2xl border-2 space-y-1.5 ${
            agreeWarning && !agreedTerms
              ? "bg-rose-50 border-rose-400"
              : "bg-stone-50 border-stone-200"
          }`}
        >
          <label className="flex items-start gap-2 text-[11px] font-bold text-stone-700 cursor-pointer select-none leading-relaxed">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => {
                setAgreedTerms(e.target.checked);
                if (e.target.checked) setAgreeWarning(false);
              }}
              className="mt-0.5 w-4 h-4 accent-orange-500 shrink-0"
            />
            <span>
              我已閱讀並同意{" "}
              <Link
                href="/terms"
                target="_blank"
                className="text-orange-700 font-black underline"
              >
                服務條款與免責聲明
              </Link>{" "}
              及{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="text-orange-700 font-black underline"
              >
                隱私權政策
              </Link>
              ：本總站僅為公益性質之免費飼主互助交流平台，到府照顧與急難互助請雙方自行評估安全並自負法律責任。
            </span>
          </label>
          {agreeWarning && !agreedTerms && (
            <p className="text-[11px] font-black text-rose-600">
              ⚠️ 請先勾選同意上方免責聲明與服務條款！
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold text-stone-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>永久免費使用 · 訪客資料升級後自動無痛保留</span>
        </div>
      </div>
    </div>
  );
}
