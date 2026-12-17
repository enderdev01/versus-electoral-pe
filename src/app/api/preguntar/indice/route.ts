import { brotliCompressSync, constants } from "node:zlib";
import type { NextRequest } from "next/server";
import { indiceJson } from "@/lib/buscar-propuestas";

const CABECERAS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
  Vary: "Accept-Encoding",
};

// Medido: 597 KB en vez de los 812 KB que deja la compresión de Vercel, por 130 ms una vez.
let comprimido: Uint8Array<ArrayBuffer> | null = null;

/** Todas las propuestas en un solo archivo, para buscar sin red. Su dirección lleva la versión: ver urlIndice. */
export function GET(req: NextRequest) {
  if (!/\bbr\b/.test(req.headers.get("accept-encoding") ?? "")) return new Response(indiceJson(), { headers: CABECERAS });
  comprimido ??= new Uint8Array(brotliCompressSync(indiceJson(), { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }));
  return new Response(comprimido, { headers: { ...CABECERAS, "Content-Encoding": "br" } });
}
