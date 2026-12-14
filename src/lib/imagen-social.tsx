import { ImageResponse } from "next/og";

export const TAMANO_SOCIAL = { width: 1200, height: 630 };

/** Tarjeta para WhatsApp y redes: una cédula con tres filas y su casilla vacía. */
export function imagenSocial({ titulo, bajada, filas }: { titulo: string; bajada: string; filas: string[] }) {
  const tinta = "#17163a";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f4f5fa", color: tinta, padding: 56 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 500, paddingRight: 40 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: titulo.length > 20 ? 62 : 78, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>{titulo}</div>
            <div style={{ display: "flex", fontSize: 32, lineHeight: 1.3, marginTop: 24, color: "#55546f" }}>{bajada}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 700 }}>
            <svg width="46" height="46" viewBox="0 0 64 64" style={{ marginRight: 14 }}>
              <rect x="4" y="4" width="56" height="56" rx="9" fill="#fff" stroke={tinta} strokeWidth="6" />
              <path d="M18 17C27 27 38 39 47 48" fill="none" stroke="#c8102e" strokeWidth="9" strokeLinecap="round" />
              <path d="M47 16C37 25 26 38 17 48" fill="none" stroke="#c8102e" strokeWidth="9" strokeLinecap="round" />
            </svg>
            Versus Electoral
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#fff", border: `5px solid ${tinta}`, borderRadius: 18, overflow: "hidden" }}>
          {filas.map((fila, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                flex: 1,
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 28px",
                borderTop: i === 0 ? "none" : `4px solid ${tinta}`,
              }}
            >
              <div style={{ display: "flex", fontSize: 28, lineHeight: 1.25, width: 410 }}>
                {fila.length > 95 ? `${fila.slice(0, 92).trimEnd()}…` : fila}
              </div>
              <div style={{ display: "flex", width: 76, height: 76, border: `5px solid ${tinta}`, borderRadius: 12 }} />
            </div>
          ))}
        </div>
      </div>
    ),
    TAMANO_SOCIAL
  );
}
