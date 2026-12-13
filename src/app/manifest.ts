import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "台灣人揪團組隊交友萬用搜尋器 - Taiwan+1",
    short_name: "Taiwan+1",
    description:
      "全台灣24小時365天隨時隨地找伴+1，支持永久免費使用。讓全台灣人任何空出的時間，都可以找到志同道合的夥伴，沒有人應該一個人，一起終結孤單！",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf8f5",
    theme_color: "#ff6b35",
    lang: "zh-Hant-TW",
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
