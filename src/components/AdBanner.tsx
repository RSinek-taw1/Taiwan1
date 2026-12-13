"use client";

import { useEffect, useRef } from "react";

interface AdBannerProps {
  slot?: string;
  label?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdBanner({ slot, label = "贊助廣告版位（支持 Taiwan+1 永久免費營運）" }: AdBannerProps) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!clientId || !slot || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense push errors during hot reload or adblock
    }
  }, [clientId, slot]);

  // Real Google AdSense unit when configured
  if (clientId && slot) {
    return (
      <div className="my-2 p-2 rounded-2xl bg-stone-50 border border-stone-200 overflow-hidden">
        <div className="text-[10px] text-stone-400 text-center mb-1">贊助廣告</div>
        <ins
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={clientId}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  // Clean preview placeholder in local dev so placement can be verified before AdSense approval
  if (process.env.NODE_ENV === "development") {
    return (
      <div className="my-2 px-4 py-3 rounded-2xl bg-stone-50 border border-dashed border-stone-300 text-center">
        <div className="text-[10px] font-black text-stone-400 tracking-wide">GOOGLE ADSENSE 預留版位</div>
        <div className="text-[11px] text-stone-500 mt-0.5">{label}</div>
      </div>
    );
  }

  return null;
}
