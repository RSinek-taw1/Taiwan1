"use client";

import { useRouter } from "next/navigation";
import { LoginPromptModal } from "@/components/LoginPromptModal";

export default function LoginPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-white flex items-center justify-center p-4">
      <LoginPromptModal
        open={true}
        onClose={() => router.push("/")}
        title="歡迎來到台灣寵物終身陪伴總站"
        subtitle="使用 Google 或 LINE 登入，發起同區互助照顧／緊急 SOS、申請認證良人、幫毛孩建立每日一照日記與彩虹橋紀念室！"
        callbackUrl="/"
      />
    </main>
  );
}
