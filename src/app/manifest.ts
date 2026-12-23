import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/petConstants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.name,
    short_name: BRAND.shortName,
    description: BRAND.subtitle,
    start_url: "/",
    display: "standalone",
    background_color: "#faf6f0",
    theme_color: "#fb923c",
    lang: "zh-Hant-TW",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
