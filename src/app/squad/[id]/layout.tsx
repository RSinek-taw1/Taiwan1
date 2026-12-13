import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCategoryDisplay } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  // Strictly select ONLY guest-safe fields for Open Graph social previews
  const post = await prisma.squadPost.findUnique({
    where: { id },
    select: {
      title: true,
      city: true,
      isOnline: true,
      category: true,
      customCategory: true,
    },
  });

  if (!post) {
    return {
      title: "揪團詳情 | Taiwan+1",
    };
  }

  const cat = getCategoryDisplay(post.category, post.customCategory);
  const tag = post.isOnline ? "線上組隊" : post.city;
  const fullTitle = `【${tag} · ${cat.label}】${post.title} | Taiwan+1`;
  const desc =
    "使用 Google 或 LINE 登入「台灣人揪團組隊交友萬用搜尋器（Taiwan+1）」解鎖完整時間地點並一鍵 +1 加入組隊！永久免費使用。";

  return {
    title: fullTitle,
    description: desc,
    alternates: {
      canonical: `/squad/${id}`,
    },
    openGraph: {
      title: fullTitle,
      description: desc,
      type: "article",
      locale: "zh_TW",
      siteName: "台灣人揪團組隊交友萬用搜尋器 | Taiwan+1",
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: ["/opengraph-image"],
    },
  };
}

export default function SquadLayout({ children }: { children: React.ReactNode }) {
  return children;
}
