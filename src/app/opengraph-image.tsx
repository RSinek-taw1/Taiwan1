import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import path from "path";

export const runtime = "nodejs";
export const alt = "台灣寵物終身陪伴總站 - 用心延續寵物的愛";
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
        {/* Left: Official Pet Station Logo */}
        {logoSrc && (
          <div
            style={{
              display: "flex",
              width: "360px",
              height: "360px",
              borderRadius: "999px",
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
              alt="台灣寵物終身陪伴總站 Logo"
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
            gap: "20px",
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
                fontSize: "26px",
                fontWeight: 900,
              }}
            >
              站長・馬吉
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
              全台 22 縣市行政區
            </div>
          </div>

          <div style={{ fontSize: "52px", fontWeight: 900, lineHeight: 1.2, color: "#0c0a09" }}>
            台灣寵物終身陪伴總站
          </div>

          <div style={{ fontSize: "25px", fontWeight: 700, color: "#44403c", lineHeight: 1.45 }}>
            用心延續寵物的愛，讓全台灣每一位飼主能更好地愛著身邊的寵物
          </div>

          <div style={{ display: "flex", gap: "12px", marginTop: "6px", flexWrap: "wrap" }}>
            <div
              style={{
                background: "#fb923c",
                color: "#0c0a09",
                border: "3px solid #0c0a09",
                padding: "8px 18px",
                borderRadius: "16px",
                fontSize: "20px",
                fontWeight: 900,
              }}
            >
              同區互助照顧
            </div>
            <div
              style={{
                background: "#fda4af",
                color: "#0c0a09",
                border: "3px solid #0c0a09",
                padding: "8px 18px",
                borderRadius: "16px",
                fontSize: "20px",
                fontWeight: 900,
              }}
            >
              緊急 SOS 協尋
            </div>
            <div
              style={{
                background: "#ddd6fe",
                color: "#0c0a09",
                border: "3px solid #0c0a09",
                padding: "8px 18px",
                borderRadius: "16px",
                fontSize: "20px",
                fontWeight: 900,
              }}
            >
              彩虹橋心靈專區
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
