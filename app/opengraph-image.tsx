import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "CoutureFlow — Le logiciel de gestion pour les ateliers de couture";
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
          padding: "76px",
          color: "#f7f5ed",
          background: "linear-gradient(135deg, #102d25 0%, #1d5543 58%, #b28b58 140%)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, fontWeight: 700 }}>
          <div style={{ width: 54, height: 54, borderRadius: 16, background: "#e9dfc9", color: "#173f32", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>✂</div>
          CoutureFlow
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 24, letterSpacing: 5, color: "#e9dfc9" }}>VOTRE ATELIER, MIEUX ORGANISÉ</div>
          <div style={{ fontSize: 68, lineHeight: 1.08, fontWeight: 700, maxWidth: 950 }}>
            Le logiciel de gestion pensé pour les ateliers de couture.
          </div>
          <div style={{ fontSize: 28, color: "#e5e8df" }}>Clients · Commandes · Mensurations · Suivi financier</div>
        </div>
        <div style={{ fontSize: 22, color: "#e9dfc9" }}>Une organisation claire. Un atelier indépendant.</div>
      </div>
    ),
    { ...size }
  );
}
