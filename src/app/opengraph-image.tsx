import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import path from "path";

export const runtime = "nodejs";
export const alt = "台灣人揪團組隊交友萬用搜尋器 - Taiwan+1";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function getLogoDataUri() {
  try {
    const logoPath = path.join(process.cwd(), "public", "icons", "icon-512.png");
    const buf = readFileSync(logoPath);
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}

export default function OpenGraphImage() {
  const logoSrc = getLogoDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "56px 68px",
          background: "#FAF6F0",
          border: "16px solid #fb923c",
          color: "#1c1917",
          fontFamily: "sans-serif",
          gap: "48px",
        }}
      >
        {/* Left: Official Taiwan+1 Logo */}
        {logoSrc && (
          <div
            style={{
              display: "flex",
              width: "360px",
              height: "360px",
              borderRadius: "56px",
              overflow: "hidden",
              border: "6px solid #1c1917",
              boxShadow: "0 14px 0 #1c1917",
              background: "#ffffff",
              flexShrink: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt="Taiwan+1 Logo"
              width={360}
              height={360}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        )}

        {/* Right: Brand Title & Badges */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "22px",
            flex: 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                background: "#fb923c",
                color: "#0c0a09",
                border: "3px solid #0c0a09",
                padding: "8px 22px",
                borderRadius: "999px",
                fontSize: "28px",
                fontWeight: 900,
              }}
            >
              Taiwan+1
            </div>
            <div
              style={{
                background: "#ffffff",
                color: "#1c1917",
                border: "3px solid #1c1917",
                padding: "8px 20px",
                borderRadius: "999px",
                fontSize: "22px",
                fontWeight: 800,
              }}
            >
              24H · 365天 · 永久免費
            </div>
          </div>

          <div style={{ fontSize: "52px", fontWeight: 900, lineHeight: 1.2, color: "#0c0a09" }}>
            台灣人揪團組隊交友萬用搜尋器
          </div>

          <div style={{ fontSize: "26px", fontWeight: 700, color: "#44403c", lineHeight: 1.4 }}>
            隨時隨地 30 秒找到同伴，一起終結孤單！
          </div>

          <div style={{ display: "flex", gap: "14px", marginTop: "6px" }}>
            <div
              style={{
                background: "#fb923c",
                color: "#0c0a09",
                border: "3px solid #0c0a09",
                padding: "10px 20px",
                borderRadius: "16px",
                fontSize: "22px",
                fontWeight: 900,
              }}
            >
              實體活動揪團 +1
            </div>
            <div
              style={{
                background: "#a78bfa",
                color: "#0c0a09",
                border: "3px solid #0c0a09",
                padding: "10px 20px",
                borderRadius: "16px",
                fontSize: "22px",
                fontWeight: 900,
              }}
            >
              線上 Online 組隊 +1
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
