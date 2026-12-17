import { ambitoDeGobierno, autoridades } from "./autoridades";
import { detectarLugar, TODOS, type FiltroPropuestas, type PropuestaHallada } from "./buscador";
import { propuestasPorId } from "./buscar-propuestas";

export const PREGUNTA_MIN = 3;
export const PREGUNTA_MAX = 160;
const FUENTES_MAX = 12;

function leerTexto(params: URLSearchParams): string | null {
  const pregunta = (params.get("q") ?? "").replace(/\s+/g, " ").trim();
  return pregunta.length < PREGUNTA_MIN || pregunta.length > PREGUNTA_MAX ? null : pregunta;
}

/** Valida lo que llega por la URL a /api/preguntar; null si no sirve. */
export function leerPregunta(params: URLSearchParams): { pregunta: string; filtro: FiltroPropuestas } | null {
  const pregunta = leerTexto(params);
  if (!pregunta) return null;
  const distrito = params.get("distrito");
  let ambito: string | null = null;
  if (distrito && distrito !== TODOS) {
    ambito = ambitoDeGobierno(distrito);
    if (!ambito) return null;
  } else if (!distrito) {
    ambito = detectarLugar(pregunta, [...autoridades().values()].map((a) => ({ slug: a.ambito, lugar: a.lugar })));
  }
  return { pregunta, filtro: { ambito: ambito ?? undefined, soloGanadores: params.get("ganadores") === "1" } };
}

/**
 * Valida lo que llega a /api/preguntar/resumen: la pregunta y los números de las
 * propuestas que el visitante tiene delante. Así cada [n] cita lo que se ve.
 */
export function leerPedidoResumen(params: URLSearchParams): { pregunta: string; fuentes: PropuestaHallada[] } | null {
  const pregunta = leerTexto(params);
  const ids = (params.get("ids") ?? "").split(",").map(Number);
  if (!pregunta || ids.length > FUENTES_MAX || !ids.every((id) => Number.isSafeInteger(id) && id > 0)) return null;
  const fuentes = propuestasPorId(ids);
  return fuentes && { pregunta, fuentes };
}
