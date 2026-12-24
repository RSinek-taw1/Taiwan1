import type { Metadata, Viewport } from "next";
import { Noto_Sans_TC } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";
import { BottomNav } from "@/components/BottomNav";
import { AdSenseScript } from "@/components/AdSenseScript";
import { BRAND } from "@/lib/petConstants";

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
    default: `${BRAND.name} | 站長馬吉`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "用心延續寵物的愛，讓全台灣每一位飼主能更好地愛著身邊的寵物。全台灣各行政區飼主到府互助照顧狗狗、緊急SOS走失協尋與救援、認證良人、每日一照毛孩日記、動物醫院與領養情報、狗狗公益周邊義賣、彩虹橋心靈陪伴專區。",
  keywords: [
    "台灣寵物終身陪伴總站",
    "寵物互助",
    "到府遛狗",
    "到府餵食",
    "寵物照顧",
    "狗狗走失協尋",
    "寵物緊急SOS",
    "動物醫院推薦",
    "寵物領養",
    "毛孩日記",
    "寵物離世",
    "彩虹橋",
    "寵物紀念",
    "站長馬吉",
  ],
  authors: [{ name: `站長${BRAND.directorName}`, url: `${siteUrl}/creator` }],
  creator: `站長${BRAND.directorName}`,
  publisher: BRAND.name,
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
    siteName: BRAND.name,
    title: `${BRAND.name} | 用心延續寵物的愛`,
    description: BRAND.subtitle,
    images: [
      {
        url: "/icons/og-pet-station-v2.jpg",
        width: 1200,
        height: 630,
        alt: `${BRAND.name} 官方 Logo`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | 用心延續寵物的愛`,
    description: BRAND.subtitle,
    images: ["/icons/og-pet-station-v2.jpg"],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: BRAND.shortName,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png?v=20261224", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png?v=20261224", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png?v=20261224", sizes: "180x180", type: "image/png" },
    ],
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
      name: BRAND.name,
      url: siteUrl,
      inLanguage: "zh-Hant-TW",
      description: BRAND.subtitle,
    },
    {
      "@type": "Organization",
      name: `${BRAND.name}（站長${BRAND.directorName}）`,
      url: siteUrl,
      logo: `${siteUrl}/icons/icon-512.png`,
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
