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
        src: "/icons/maji-director.jpg",
        sizes: "512x512",
        type: "image/jpeg",
        purpose: "any",
      },
    ],
  };
}
