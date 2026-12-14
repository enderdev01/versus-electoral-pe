import { ambitoDeGobierno } from "./autoridades";
import type { FiltroPropuestas } from "./buscar-propuestas";

export const PREGUNTA_MIN = 3;
export const PREGUNTA_MAX = 160;

/** Valida lo que llega por la URL a /api/preguntar; null si no sirve. */
export function leerPregunta(params: URLSearchParams): { pregunta: string; filtro: FiltroPropuestas } | null {
  const pregunta = (params.get("q") ?? "").replace(/\s+/g, " ").trim();
  if (pregunta.length < PREGUNTA_MIN || pregunta.length > PREGUNTA_MAX) return null;
  const ambito = params.get("distrito") || undefined;
  if (ambito && !ambitoDeGobierno(ambito)) return null;
  return { pregunta, filtro: { ambito, soloGanadores: params.get("ganadores") === "1" } };
}
