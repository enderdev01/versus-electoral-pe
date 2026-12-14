import { NextResponse, type NextRequest } from "next/server";
import { buscarPropuestas } from "@/lib/buscar-propuestas";
import { leerPregunta } from "@/lib/pregunta";

// Los planes no cambian: la misma pregunta da siempre la misma lista.
const CACHE = "public, s-maxage=86400, stale-while-revalidate=604800";

export function GET(req: NextRequest) {
  const leida = leerPregunta(req.nextUrl.searchParams);
  if (!leida) return NextResponse.json({ error: "Pregunta no válida" }, { status: 400 });
  return NextResponse.json(
    { fuentes: buscarPropuestas(leida.pregunta, leida.filtro) },
    { headers: { "Cache-Control": CACHE } }
  );
}
