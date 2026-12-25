"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoginPromptModal } from "@/components/LoginPromptModal";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const upgradeOnly = searchParams.get("mode") === "upgrade";
  const guestId = searchParams.get("guestId");
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  return (
    <main className="min-h-screen bg-[#F4F1EA] flex flex-col items-center justify-center p-4 gap-4">
      <div className="w-full max-w-sm rounded-3xl overflow-hidden border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] bg-[#FAF8F3]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/banners/lobby-hero.jpg"
          alt="台灣寵物終身陪伴總站歡迎插畫"
          className="w-full h-36 object-cover object-center"
        />
      </div>
      <LoginPromptModal
        open={true}
        onClose={() => router.push("/")}
        upgradeOnly={upgradeOnly}
        currentGuestId={guestId}
        callbackUrl={callbackUrl}
      />
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4 text-sm font-bold text-stone-500">
          載入登入頁面中…
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
