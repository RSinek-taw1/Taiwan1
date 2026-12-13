import type { Metadata, Viewport } from "next";
import { Noto_Sans_TC } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";
import { BottomNav } from "@/components/BottomNav";

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "台灣人揪團組隊交友萬用搜尋器 | Taiwan+1",
  description:
    "全台灣24小時365天隨時隨地找伴+1，支持永久免費使用。讓全台灣人任何空出的時間，都可以找到志同道合的夥伴，沒有人應該一個人，一起終結孤單！",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Taiwan+1",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.svg", type: "image/svg+xml" },
      { url: "/icons/icon-512.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/icon-192.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#ff6b35",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-TW">
      <body className={`${notoSansTC.className} antialiased min-h-screen bg-stone-50`}>
        <PwaRegister />
        <div className="mx-auto min-h-screen max-w-lg bg-white shadow-[0_0_40px_rgba(0,0,0,0.05)] relative pb-24">
          {children}
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
