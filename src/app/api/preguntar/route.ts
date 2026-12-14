import { NextResponse, type NextRequest } from "next/server";
import { buscarPropuestas } from "@/lib/buscar-propuestas";
import { leerPregunta } from "@/lib/pregunta";

// Solo la CDN, que se vacía en cada despliegue. Sin stale-while-revalidate: el
// navegador mostraría una lista vieja junto a un resumen que cita la nueva.
const CACHE = "public, max-age=0, s-maxage=86400";

export function GET(req: NextRequest) {
  const leida = leerPregunta(req.nextUrl.searchParams);
  if (!leida) return NextResponse.json({ error: "Pregunta no válida" }, { status: 400 });
  return NextResponse.json(
    { fuentes: buscarPropuestas(leida.pregunta, leida.filtro) },
    { headers: { "Cache-Control": CACHE } }
  );
}
