"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { ShieldCheck, X, Sparkles } from "lucide-react";

interface LoginPromptModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  callbackUrl?: string;
}

export function LoginPromptModal({
  open,
  onClose,
  title = "登入台灣寵物終身陪伴總站",
  subtitle = "為保護全台灣飼主與毛孩的安全，請使用 Google 或 LINE 登入，即可查看完整互助資訊、申請認證良人、幫毛孩記錄每日一照或建立彩虹橋紀念室。",
  callbackUrl = "/",
}: LoginPromptModalProps) {
  const [providers, setProviders] = useState({ google: false, line: false, demo: true });
  const [nickname, setNickname] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreeWarning, setAgreeWarning] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch("/api/auth-providers")
      .then((r) => r.json())
      .then((data) => setProviders(data))
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  async function handleOAuthOrDemo(provider: "google" | "line") {
    if (!agreedTerms) {
      setAgreeWarning(true);
      return;
    }
    setAgreeWarning(false);
    setLoading(provider);
    try {
      const isRealConfigured = provider === "google" ? providers.google : providers.line;
      if (isRealConfigured) {
        await signIn(provider, { callbackUrl });
      } else if (providers.demo) {
        await signIn("demo", {
          providerLabel: provider,
          nickname: nickname.trim() || (provider === "line" ? "LINE 體驗夥伴" : "Google 體驗夥伴"),
          isAnonymous: String(isAnonymous),
          callbackUrl,
        });
      }
    } finally {
      setLoading(null);
    }
  }

  const usingDemoFallback = !providers.google && !providers.line && providers.demo;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-start justify-between mb-3">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-stone-900 bg-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/pet-station-logo.jpg"
              alt="台灣寵物終身陪伴總站 Logo"
              className="w-full h-full object-cover"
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

        <h2 className="text-xl font-black text-stone-900">{title}</h2>
        <p className="text-sm text-stone-500 mt-1.5 leading-relaxed">{subtitle}</p>

        {usingDemoFallback && (
          <div className="mt-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
              <Sparkles className="w-4 h-4 text-amber-600" />
              本地體驗模式（免先申請 OAuth 金鑰即可完整測試）
            </div>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="輸入你想用的自訂暱稱（留空則用預設名稱）"
              maxLength={24}
              className="w-full px-3 py-2 text-sm bg-white border border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded border-stone-300 text-orange-500 focus:ring-orange-400"
              />
              預設以「匿名夥伴」身分顯示（之後可隨時在個人頁切換）
            </label>
          </div>
        )}

        {/* Mandatory Legal Disclaimer Clickwrap Checkbox */}
        <div
          className={`mt-4 p-3.5 rounded-2xl border-2 space-y-2 ${
            agreeWarning && !agreedTerms
              ? "bg-rose-50 border-rose-400"
              : "bg-stone-50 border-stone-200"
          }`}
        >
          <label className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer select-none leading-relaxed">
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
              <Link href="/terms" target="_blank" className="text-orange-600 font-black underline">
                服務條款與免責聲明
              </Link>{" "}
              及{" "}
              <Link href="/privacy" target="_blank" className="text-orange-600 font-black underline">
                隱私權政策
              </Link>
              ：明確了解本平台僅為免費交流空間，<strong>一切活動內容（含政治、宗教等立場）均與站方無關，若有法律責任請各用戶自負</strong>。
            </span>
          </label>
          {agreeWarning && !agreedTerms && (
            <p className="text-[11px] font-black text-rose-600">
              ⚠️ 請先勾選同意上方免責聲明與服務條款，才能進行登入！
            </p>
          )}
        </div>

        <div className="mt-4 space-y-3">
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => handleOAuthOrDemo("line")}
            className={`btn-3d w-full py-3.5 px-4 rounded-2xl bg-[#06C755] hover:bg-[#05b34c] text-white font-black text-sm flex items-center justify-center gap-2.5 disabled:opacity-60 ${
              !agreedTerms ? "opacity-60" : ""
            }`}
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
            </svg>
            {loading === "line" ? "登入中..." : "使用 LINE 帳號登入"}
          </button>

          <button
            type="button"
            disabled={loading !== null}
            onClick={() => handleOAuthOrDemo("google")}
            className={`btn-3d w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-stone-50 text-stone-800 font-black text-sm flex items-center justify-center gap-2.5 disabled:opacity-60 ${
              !agreedTerms ? "opacity-60" : ""
            }`}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {loading === "google" ? "登入中..." : "使用 Google 帳號登入"}
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-stone-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>永久免費使用 · App 內建聊天室 · 可隨時選擇匿名</span>
        </div>
      </div>
    </div>
  );
}
