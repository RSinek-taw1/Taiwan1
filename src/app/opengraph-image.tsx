import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "台灣人揪團組隊交友萬用搜尋器 - Taiwan+1";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #f97316 0%, #f43f5e 48%, #7c3aed 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              color: "#f97316",
              padding: "12px 28px",
              borderRadius: "24px",
              fontSize: "40px",
              fontWeight: 900,
            }}
          >
            Taiwan+1
          </div>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 700,
              background: "rgba(255,255,255,0.2)",
              padding: "10px 24px",
              borderRadius: "999px",
            }}
          >
            24H · 365天 · 永久免費使用
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "62px", fontWeight: 900, lineHeight: 1.2 }}>
            台灣人揪團組隊交友萬用搜尋器
          </div>
          <div style={{ fontSize: "32px", fontWeight: 700, opacity: 0.95 }}>
            沒有人應該一個人，一起終結孤單！隨時隨地找伴 +1
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "18px",
            fontSize: "24px",
            fontWeight: 800,
          }}
        >
          <div
            style={{
              background: "#ffffff",
              color: "#ea580c",
              padding: "12px 24px",
              borderRadius: "18px",
            }}
          >
            線下實體活動（橘色區）
          </div>
          <div
            style={{
              background: "#ffffff",
              color: "#7c3aed",
              padding: "12px 24px",
              borderRadius: "18px",
            }}
          >
            線上 Online 組隊（紫色區）
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
