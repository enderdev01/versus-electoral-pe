import { NextResponse, type NextRequest } from "next/server";
import { buscarPropuestas } from "@/lib/buscar-propuestas";
import { crearLimite } from "@/lib/limite";
import { leerPregunta } from "@/lib/pregunta";
import { resumirConIA } from "@/lib/resumen-ia";

export const maxDuration = 30;

// Cada pregunta distinta cuesta una llamada; repetida, la contesta la CDN hasta
// el siguiente despliegue. Nunca una copia vieja: sus [n] citan la lista actual.
const CACHE = "public, max-age=0, s-maxage=604800";
const SIN_CACHE = { "Cache-Control": "no-store" };

// 60 y no menos: en Perú miles de teléfonos salen a internet con la misma IP.
const permitir = crearLimite({ porVisitante: 60, total: 300, ventanaMs: 60 * 60 * 1000 });

export async function GET(req: NextRequest) {
  const leida = leerPregunta(req.nextUrl.searchParams);
  if (!leida) return NextResponse.json({ error: "Pregunta no válida" }, { status: 400 });

  const visitante = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconocido";
  if (!permitir(visitante)) {
    return NextResponse.json({ resumen: null }, { status: 429, headers: SIN_CACHE });
  }

  try {
    const resumen = await resumirConIA(leida.pregunta, buscarPropuestas(leida.pregunta, leida.filtro));
    return NextResponse.json({ resumen }, { headers: resumen ? { "Cache-Control": CACHE } : SIN_CACHE });
  } catch (error) {
    console.error(`[IA] /api/preguntar/resumen: ${error instanceof Error ? error.message : error}`);
    return NextResponse.json({ resumen: null }, { status: 502, headers: SIN_CACHE });
  }
}
