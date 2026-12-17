import { NextResponse, type NextRequest } from "next/server";
import { repartir } from "@/lib/a-ciegas";
import { ambitoDeGobierno } from "@/lib/autoridades";
import { AMBITO_PROVINCIAL } from "@/lib/municipales";

/** Reparte una partida nueva en cada llamada, por eso no se guarda en caché. */
export function GET(req: NextRequest) {
  const ambito = ambitoDeGobierno(req.nextUrl.searchParams.get("distrito") || AMBITO_PROVINCIAL);
  if (!ambito) return NextResponse.json({ error: "Distrito no válido" }, { status: 400 });
  return NextResponse.json({ rondas: repartir(ambito) }, { headers: { "Cache-Control": "no-store" } });
}
