import { AMBITO_PROVINCIAL, candidatosPorAmbito, type CandidatoMunicipal } from "./municipales";
import { normalize } from "./normalize";
import { DIMENSIONES_PLAN, obtenerPlanGobierno, type PropuestaView } from "./planes-gobierno";

/** Versus a ciegas: dos propuestas reales del mismo tema, sin decir de quién son. */

export const RONDAS = 5;

/** Pocas personas por partida, para que al final se vea si una se repite entre lo que marcaste. */
const PERSONAS = 4;

/** Más cortas no dicen nada; más largas no se comparan de un vistazo. */
const LARGO_MIN = 40;
const LARGO_MAX = 240;

export interface OpcionCiega {
  id: number;
  objetivo: string;
  meta: string | null;
  candidato: { nombre: string; partido: string; slug: string };
}

export interface Ronda {
  dimension: string;
  opciones: [OpcionCiega, OpcionCiega];
}

/** La propuesta delata a su autor si nombra al candidato o a su partido. */
function delata(texto: string, candidato: CandidatoMunicipal): boolean {
  const t = normalize(texto);
  return [candidato.nombre, candidato.partido, ...candidato.keywords].some((k) => t.includes(normalize(k)));
}

function barajar<T>(lista: readonly T[], azar: () => number): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function elegibles(candidato: CandidatoMunicipal, dimension: string): PropuestaView[] {
  return (obtenerPlanGobierno(candidato.slug)?.propuestas ?? []).filter(
    (p) =>
      p.dimension === dimension &&
      p.objetivo.length >= LARGO_MIN &&
      p.objetivo.length <= LARGO_MAX &&
      (p.meta?.length ?? 0) <= LARGO_MAX &&
      !delata(`${p.objetivo} ${p.meta ?? ""}`, candidato)
  );
}

/**
 * Reparte las rondas de una partida. Cada ronda enfrenta a dos candidatos
 * distintos del mismo ámbito sobre el mismo tema y ninguna propuesta se repite.
 * Devuelve menos rondas, o ninguna, si el ámbito no tiene material suficiente.
 */
export function repartir(ambito: string = AMBITO_PROVINCIAL, azar: () => number = Math.random): Ronda[] {
  const candidatos = barajar(candidatosPorAmbito(ambito), azar);
  const mesa = candidatos.slice(0, PERSONAS);
  const suplentes = candidatos.slice(PERSONAS);
  const temas = barajar(DIMENSIONES_PLAN, azar);
  const usadas = new Set<number>();
  const apariciones = new Map<string, number>();
  const rondas: Ronda[] = [];

  for (let i = 0; i < RONDAS; i++) {
    const dimension = temas[i % temas.length];
    // Primero quienes menos han salido; los suplentes entran solo si alguien no tiene propuesta del tema.
    const turno = [
      ...barajar(mesa, azar).sort((a, b) => (apariciones.get(a.slug) ?? 0) - (apariciones.get(b.slug) ?? 0)),
      ...suplentes,
    ];
    const opciones: OpcionCiega[] = [];
    for (const candidato of turno) {
      const propuesta = barajar(elegibles(candidato, dimension), azar).find((p) => !usadas.has(p.jneId));
      if (!propuesta) continue;
      opciones.push({
        id: propuesta.jneId,
        objetivo: propuesta.objetivo,
        meta: propuesta.meta,
        candidato: { nombre: candidato.nombre, partido: candidato.partido, slug: candidato.slug },
      });
      if (opciones.length === 2) break;
    }
    if (opciones.length < 2) continue;
    for (const o of opciones) {
      usadas.add(o.id);
      apariciones.set(o.candidato.slug, (apariciones.get(o.candidato.slug) ?? 0) + 1);
    }
    rondas.push({ dimension, opciones: [opciones[0], opciones[1]] });
  }
  return rondas;
}
