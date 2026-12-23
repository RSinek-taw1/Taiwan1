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
    <main className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4">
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
