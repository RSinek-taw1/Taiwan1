"use client";

import { useRouter } from "next/navigation";
import { LoginPromptModal } from "@/components/LoginPromptModal";

export default function LoginPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-[#faf8f5] flex items-center justify-center p-4">
      <LoginPromptModal
        open={true}
        onClose={() => router.push("/")}
        title="歡迎來到台灣人揪團組隊交友萬用搜尋器"
        subtitle="使用 Google 或 LINE 登入，隨時隨地發起或 +1 加入全台揪團，在 App 內安心聊天不尷尬！"
        callbackUrl="/"
      />
    </main>
  );
}
