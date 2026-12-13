import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "關於站長卡皮88與私信聯絡（2026by站長卡皮88）",
  description:
    "認識台灣人揪團組隊交友萬用搜尋器（Taiwan+1）創辦人站長卡皮88，有任何功能許願、合作提案或問題回報歡迎直接私信站長！",
  alternates: {
    canonical: "/creator",
  },
};

export default function CreatorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
