import { buildConteoOficialView, URL_CREDENCIALES, type ConteoAmbitoView } from "./conteo-oficial";
import { AMBITO_PROVINCIAL, candidatosPorAmbito, DISTRITO_BY_SLUG, type CandidatoMunicipal } from "./municipales";
import { normalize } from "./normalize";
import { obtenerPlanGobierno, type PlanGobiernoView } from "./planes-gobierno";

/** Ganadores que ya recibieron su credencial, según la lista de URL_CREDENCIALES. */
const CON_CREDENCIAL = new Set([
  "pueblo-libre", "san-miguel", "lince", "san-isidro", "magdalena-del-mar", "san-martin-de-porres", "rimac",
  "independencia", "comas", "puente-piedra", "los-olivos", "carabayllo", "ancon", "barranco", "chorrillos",
  "la-molina", "santiago-de-surco",
]);

export interface Autoridad {
  ambito: string;
  lugar: string;
  nombre: string;
  partido: string;
  /** Slug de la foto y de la ficha /alcaldes/[slug]; null si no está en el padrón cargado. */
  ficha: string | null;
  /** Nadie proclamado todavía: `nombre` describe el cargo, no a una persona. */
  vacante: boolean;
  /** Qué se puede afirmar hoy sobre el cargo, en una frase. */
  estado: string;
  nota: string | null;
  fuente: string;
  porcentaje: number;
  votos: number | null;
  plan: PlanGobiernoView | null;
  /** Quién encabezaba la lista cuando el JNE registró el plan, si no es la autoridad. */
  planDe: string | null;
  resultados: ConteoAmbitoView;
}

const URL_ONPE = "https://resultadoelectoral.onpe.gob.pe";

/** El candidato del padrón que encabezaba la lista de ese partido en ese ámbito. */
function cabezaDeLista(ambito: string, partido: string | null): CandidatoMunicipal | null {
  if (!partido) return null;
  const buscado = normalize(partido);
  return (
    candidatosPorAmbito(ambito).find((c) => {
      const propio = normalize(c.partido);
      return buscado === propio || buscado.startsWith(`${propio} `);
    }) ?? null
  );
}

/** El Cercado no elige alcalde: lo gobierna la alcaldía metropolitana. */
export function ambitoDeGobierno(slug: string): string | null {
  if (slug === AMBITO_PROVINCIAL) return slug;
  const distrito = DISTRITO_BY_SLUG.get(slug);
  if (!distrito) return null;
  return distrito.sinAlcaldiaPropia ? AMBITO_PROVINCIAL : slug;
}

let cache: Map<string, Autoridad> | null = null;

/** Quién gobierna cada ámbito desde 2027, por slug de ámbito y en el orden del padrón. */
export function autoridades(): Map<string, Autoridad> {
  if (cache) return cache;
  cache = new Map();
  for (const vista of buildConteoOficialView()?.ambitos ?? []) {
    const ganadora = vista.filas[0];
    if (!ganadora) continue;
    const { proclamacion } = vista;
    const lista = ganadora.slug ? null : cabezaDeLista(vista.slug, ganadora.partido);
    const planSlug = ganadora.slug ?? lista?.slug;
    const plan = planSlug ? obtenerPlanGobierno(planSlug) : null;
    const conCredencial = CON_CREDENCIAL.has(vista.slug);
    cache.set(vista.slug, {
      ambito: vista.slug,
      lugar: vista.nombre,
      nombre: proclamacion?.nombre ?? ganadora.nombre,
      partido: proclamacion?.partido ?? ganadora.partido ?? "Sin partido registrado",
      ficha: proclamacion ? null : ganadora.slug,
      vacante: proclamacion?.vacante ?? false,
      estado:
        proclamacion?.titulo ??
        (conCredencial ? "Ganó la alcaldía y ya recibió su credencial" : "Encabezó la lista más votada, según la ONPE"),
      nota: proclamacion?.nota ?? null,
      fuente: proclamacion?.url ?? (conCredencial ? URL_CREDENCIALES : URL_ONPE),
      porcentaje: ganadora.porcentaje,
      votos: ganadora.votos,
      plan,
      planDe: plan && lista ? lista.nombre : null,
      resultados: vista,
    });
  }
  return cache;
}

/** Autoridad de un distrito o de Lima Metropolitana; null si el slug no existe. */
export function autoridadDe(slug: string): Autoridad | null {
  const ambito = ambitoDeGobierno(slug);
  return ambito ? (autoridades().get(ambito) ?? null) : null;
}
