"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    const alreadyDismissed = sessionStorage.getItem("tw1_pwa_dismissed") === "1";
    if (alreadyDismissed) return;

    const ua = window.navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);

    if (isIos) {
      setShowIosHint(true);
      setDismissed(false);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (dismissed || (!deferredPrompt && !showIosHint)) return null;

  function dismiss() {
    setDismissed(true);
    sessionStorage.setItem("tw1_pwa_dismissed", "1");
  }

  async function install() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
      setDismissed(true);
    }
  }

  return (
    <div className="mx-4 mt-3 p-3 rounded-2xl bg-orange-400 text-stone-950 border-2 border-stone-900 shadow-sm flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-white/60 flex items-center justify-center shrink-0">
          {showIosHint ? <Share className="w-4 h-4" /> : <Download className="w-4 h-4" />}
        </div>
        <div className="text-xs leading-snug">
          <div className="font-black">安裝 Taiwan+1 到手機桌面</div>
          {showIosHint ? (
            <div className="text-stone-900 font-bold text-[11px]">點擊瀏覽器「分享」→「加入主畫面」隨時 +1</div>
          ) : (
            <div className="text-stone-900 font-bold text-[11px]">像原生 App 一樣一鍵開啟，永久免費</div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {!showIosHint && (
          <button
            onClick={install}
            className="btn-3d-sm px-3 py-1.5 rounded-xl bg-white text-stone-950 font-black text-xs"
          >
            安裝
          </button>
        )}
        <button
          onClick={dismiss}
          className="p-1.5 rounded-lg hover:bg-black/10"
          aria-label="暫時隱藏"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
