import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "全台灣組隊搜尋器 - Taiwan+1",
    short_name: "Taiwan+1",
    description:
      "全台揪團組隊隨時隨地+1 永久免費使用。讓全台灣人任何空出的時間，都可以找到志同道合的夥伴，沒有人應該一個人，一起終結孤單！",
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
