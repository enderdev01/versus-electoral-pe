import { NextResponse, type NextRequest } from "next/server";
import { buscarPropuestas } from "@/lib/buscar-propuestas";
import { leerPregunta } from "@/lib/pregunta";

// Solo la CDN, que se vacía en cada despliegue.
const CACHE = "public, max-age=0, s-maxage=86400";

/** La misma búsqueda que hace el navegador, para cuando todavía no tiene el índice. */
export function GET(req: NextRequest) {
  const leida = leerPregunta(req.nextUrl.searchParams);
  if (!leida) return NextResponse.json({ error: "Pregunta no válida" }, { status: 400 });
  return NextResponse.json(buscarPropuestas(leida.pregunta, leida.filtro), { headers: { "Cache-Control": CACHE } });
}
