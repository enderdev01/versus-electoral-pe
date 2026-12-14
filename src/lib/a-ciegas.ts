import { AMBITO_PROVINCIAL, candidatosPorAmbito, type CandidatoMunicipal } from "./municipales";
import { normalize } from "./normalize";
import { DIMENSIONES_PLAN, obtenerPlanGobierno, type PropuestaView } from "./planes-gobierno";
import { metaLegible } from "./temas-plan";

/** Versus a ciegas: dos propuestas reales del mismo tema, sin decir de quién son. */

export const RONDAS = 5;

/** Pocas personas por partida, para que al final se vea si una se repite entre lo que marcaste. */
const PERSONAS = 4;

/** Más cortas no dicen nada. */
const LARGO_MIN = 40;

/** Cortas, que se comparan de un vistazo; más largas solo donde hay pocos candidatos y no alcanza. */
const LARGOS_MAX = [170, 300, 600];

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

function elegibles(candidato: CandidatoMunicipal, dimension: string, largoMax: number): PropuestaView[] {
  return (obtenerPlanGobierno(candidato.slug)?.propuestas ?? []).filter(
    (p) =>
      p.dimension === dimension &&
      p.objetivo.length >= LARGO_MIN &&
      p.objetivo.length <= largoMax &&
      (metaLegible(p)?.length ?? 0) <= largoMax &&
      !delata(`${p.objetivo} ${metaLegible(p) ?? ""}`, candidato)
  );
}

/** Una ronda real para la demostración: la de textos más cortos, que se lee en dos segundos. */
export function rondaDeMuestra(): Ronda | undefined {
  const largo = ({ opciones: [a, b] }: Ronda) => Math.max(a.objetivo.length, b.objetivo.length);
  return repartir().sort((a, b) => largo(a) - largo(b))[0];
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
    let opciones: OpcionCiega[] = [];
    for (const largoMax of LARGOS_MAX) {
      opciones = [];
      for (const candidato of turno) {
        const propuesta = barajar(elegibles(candidato, dimension, largoMax), azar).find((p) => !usadas.has(p.jneId));
        if (!propuesta) continue;
        opciones.push({
          id: propuesta.jneId,
          objetivo: propuesta.objetivo,
          meta: metaLegible(propuesta),
          candidato: { nombre: candidato.nombre, partido: candidato.partido, slug: candidato.slug },
        });
        if (opciones.length === 2) break;
      }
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
