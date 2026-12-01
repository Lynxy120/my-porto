import { ImageResponse } from "next/og";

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
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 45%, #0ea5e9 140%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 24, color: "#7dd3fc", marginBottom: 16 }}>Personal Portfolio</div>
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>
          Building digital products that make impact
        </div>
        <div style={{ fontSize: 28, color: "#cbd5e1", marginTop: 24 }}>
          AI • Backend • Fullstack
        </div>
      </div>
    ),
    size,
  );
}
