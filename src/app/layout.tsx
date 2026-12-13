import type { Metadata, Viewport } from "next";
import { Noto_Sans_TC } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";
import { BottomNav } from "@/components/BottomNav";
import { AdSenseScript } from "@/components/AdSenseScript";

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL
    ? process.env.NEXT_PUBLIC_SITE_URL
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000"
).replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "台灣人揪團組隊交友萬用搜尋器 | Taiwan+1",
    template: "%s | Taiwan+1",
  },
  description:
    "全台灣24小時365天隨時隨地找伴+1，支持永久免費使用。隨時隨地30秒找到同伴，戶外運動、重訓慢跑、羽球爬山、逛展探店、喝咖啡閱讀、看電影K歌，甚至線上組隊打遊戲看直播，一起終結孤單！",
  keywords: [
    "台灣揪團",
    "揪團組隊",
    "找伴",
    "Taiwan+1",
    "台灣人揪團組隊交友萬用搜尋器",
    "台北揪團",
    "台中揪團",
    "高雄揪團",
    "台南揪團",
    "羽球揪團",
    "爬山找伴",
    "吃飯找伴",
    "線上組隊",
    "打遊戲找隊友",
    "交友活動",
    "免費揪團平台",
  ],
  authors: [{ name: "站長卡皮88", url: `${siteUrl}/creator` }],
  creator: "2026by站長卡皮88",
  publisher: "Taiwan+1",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: siteUrl,
    siteName: "台灣人揪團組隊交友萬用搜尋器 | Taiwan+1",
    title: "台灣人揪團組隊交友萬用搜尋器 | Taiwan+1",
    description:
      "全台灣24小時365天隨時隨地找伴+1，支持永久免費使用！實體活動與線上組隊 30 秒找到同伴，一起終結孤單。",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "台灣人揪團組隊交友萬用搜尋器 Taiwan+1",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "台灣人揪團組隊交友萬用搜尋器 | Taiwan+1",
    description:
      "全台灣24小時365天隨時隨地找伴+1，支持永久免費使用！實體活動與線上組隊 30 秒找到同伴。",
    images: ["/opengraph-image"],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Taiwan+1",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  ...(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID
    ? {
        other: {
          "google-adsense-account": process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID,
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#fb923c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "台灣人揪團組隊交友萬用搜尋器 | Taiwan+1",
      alternateName: ["Taiwan+1", "全台灣組隊搜尋器"],
      url: siteUrl,
      inLanguage: "zh-Hant-TW",
      description:
        "全台灣24小時365天隨時隨地找伴+1，支持永久免費使用。涵蓋實體活動揪團與線上組隊交友。",
    },
    {
      "@type": "Organization",
      name: "Taiwan+1（2026by站長卡皮88）",
      url: siteUrl,
      logo: `${siteUrl}/icons/icon-512.png`,
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "台灣人揪團組隊交友萬用搜尋器（Taiwan+1）真的永久免費使用嗎？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "是的！發起揪團、+1 報名、團內專屬聊天室與追蹤主揪功能皆永久免費使用。",
          },
        },
        {
          "@type": "Question",
          name: "未登入訪客看得到揪團的詳細地點與發文者嗎？",
          acceptedAnswer: {
            "@type": "Answer",
            text: "為了保護全台灣用戶隱私，未登入訪客僅看得到貼文標題、縣市與活動分類；使用 Google 或 LINE 登入後即可查看完整時間地點並一鍵 +1 加入。",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-TW">
      <body className={`${notoSansTC.className} antialiased min-h-screen bg-[#f2ede4]`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AdSenseScript />
        <PwaRegister />
        <div className="mx-auto min-h-screen max-w-lg bg-[#faf6f0] shadow-[0_0_40px_rgba(0,0,0,0.06)] relative pb-24">
          {children}
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
