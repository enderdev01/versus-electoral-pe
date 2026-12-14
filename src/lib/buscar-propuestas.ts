import { ambitoDeGobierno, autoridades } from "./autoridades";
import { AMBITO_PROVINCIAL, CANDIDATO_MUNICIPAL_BY_SLUG, DISTRITO_BY_SLUG } from "./municipales";
import { normalize } from "./normalize";
import { PLANES } from "./planes-gobierno";
import { metaLegible } from "./temas-plan";

/** Buscador de las 7,020 propuestas oficiales, por palabras. Alimenta /preguntar. */

export interface PropuestaHallada {
  id: number;
  dimension: string;
  problema: string;
  objetivo: string;
  meta: string | null;
  candidato: string;
  partido: string;
  slug: string;
  lugar: string;
  /** El plan es el de la lista que ganó en su ámbito. */
  gano: boolean;
}

export interface FiltroPropuestas {
  /** Slug de distrito o lima-metropolitana. */
  ambito?: string;
  soloGanadores?: boolean;
  limite?: number;
}

const VACIAS = new Set(
  ("a al algo algun alguna alguno ante como con contra cual cuales cuando cuanto de del desde donde dice dijo el ella en " +
    "entre es esta este esto hacer hacia hara haran hay la las le les lo los mas me mi mis muy ni no nos o para pero por porque " +
    "propone proponen propuesta propuestas promesa promesas prometio prometen plan planes que quien quienes se sera ser si sin " +
    "sobre son su sus tal tambien tiene tienen tu tus un una unas uno unos va van y ya " +
    "alcalde alcaldes alcaldesa candidato candidatos candidata distrito distritos municipalidad lima").split(" ")
);

/** Cómo lo dice la gente y cómo lo escriben los planes. */
const SINONIMOS: Record<string, string[]> = {
  seguridad: ["serenazgo", "delincuencia", "delito", "robo", "vigilancia"],
  inseguridad: ["seguridad", "delincuencia", "delito", "serenazgo"],
  delincuencia: ["seguridad", "delito", "robo", "serenazgo"],
  robo: ["seguridad", "delincuencia", "delito", "hurto", "serenazgo"],
  ladron: ["seguridad", "delincuencia", "delito", "robo"],
  extorsion: ["seguridad", "delincuencia", "delito", "criminalidad"],
  sicariato: ["seguridad", "delincuencia", "delito", "criminalidad"],
  basura: ["residuo", "limpieza"],
  perro: ["mascota", "canino", "animal"],
  gato: ["mascota", "animal"],
  hueco: ["pista", "bache", "vial"],
  bache: ["pista", "vial"],
  trafico: ["transito", "congestion", "vial"],
  bici: ["ciclovia", "bicicleta"],
  colegio: ["educacion", "escolar", "educativa"],
  doctor: ["salud", "medico"],
  posta: ["salud", "medico"],
  chamba: ["empleo", "laboral"],
  trabajo: ["empleo", "laboral"],
  ambulante: ["comercio", "informal"],
  arbol: ["verde", "arborizacion"],
  parque: ["verde"],
  corrupcion: ["transparencia", "integridad"],
  huaico: ["desastre", "riesgo"],
};

/** Recorte de plurales, suficiente para emparejar "parques" con "parque". */
function raiz(palabra: string): string {
  if (palabra.length > 5 && palabra.endsWith("es") && !"aeiou".includes(palabra.at(-3)!)) return palabra.slice(0, -2);
  if (palabra.length > 3 && palabra.endsWith("s")) return palabra.slice(0, -1);
  return palabra;
}

function palabras(texto: string): string[] {
  return normalize(texto)
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length > 2 && !VACIAS.has(p))
    .map(raiz);
}

interface Documento {
  propuesta: PropuestaHallada;
  ambito: string;
  /** Peso de cada palabra: cuenta más en el objetivo que en el problema o la meta. */
  pesos: Map<string, number>;
}

let indice: { documentos: Documento[]; frecuencia: Map<string, number> } | null = null;

function obtenerIndice() {
  if (indice) return indice;
  const ganadores = new Set([...autoridades().values()].map((a) => a.plan?.jneId));
  const documentos: Documento[] = [];
  const frecuencia = new Map<string, number>();

  for (const [slug, plan] of Object.entries(PLANES)) {
    const candidato = CANDIDATO_MUNICIPAL_BY_SLUG.get(slug);
    if (!candidato) continue;
    const lugar =
      candidato.ambito === AMBITO_PROVINCIAL
        ? "Lima Metropolitana"
        : (DISTRITO_BY_SLUG.get(candidato.ambito)?.nombre ?? candidato.ambito);
    for (const p of plan.propuestas) {
      const pesos = new Map<string, number>();
      for (const [texto, peso] of [[p.objetivo, 3], [p.problema, 1.5], [p.meta ?? "", 1]] as const) {
        for (const palabra of new Set(palabras(texto))) pesos.set(palabra, (pesos.get(palabra) ?? 0) + peso);
      }
      for (const palabra of pesos.keys()) frecuencia.set(palabra, (frecuencia.get(palabra) ?? 0) + 1);
      documentos.push({
        propuesta: {
          id: p.jneId,
          dimension: p.dimension,
          problema: p.problema,
          objetivo: p.objetivo,
          meta: metaLegible(p),
          candidato: candidato.nombre,
          partido: candidato.partido,
          slug,
          lugar,
          gano: ganadores.has(plan.jneId),
        },
        ambito: candidato.ambito,
        pesos,
      });
    }
  }
  indice = { documentos, frecuencia };
  return indice;
}

/** Propuestas que mejor responden a la pregunta; como máximo dos por plan para no repetir a uno solo. */
export function buscarPropuestas(
  pregunta: string,
  { ambito, soloGanadores = false, limite = 12 }: FiltroPropuestas = {}
): PropuestaHallada[] {
  const { documentos, frecuencia } = obtenerIndice();
  const terminos = new Map<string, number>();
  for (const palabra of palabras(pregunta)) {
    terminos.set(palabra, 1);
    for (const otra of SINONIMOS[palabra] ?? []) if (!terminos.has(raiz(otra))) terminos.set(raiz(otra), 0.6);
  }
  if (terminos.size === 0) return [];

  const gobierna = ambito ? ambitoDeGobierno(ambito) : null;
  const halladas: Array<{ doc: Documento; puntaje: number }> = [];
  for (const doc of documentos) {
    if (gobierna && doc.ambito !== gobierna) continue;
    if (soloGanadores && !doc.propuesta.gano) continue;
    let puntaje = 0;
    for (const [palabra, peso] of terminos) {
      const enDoc = doc.pesos.get(palabra);
      if (enDoc) puntaje += peso * enDoc * Math.log(1 + documentos.length / frecuencia.get(palabra)!);
    }
    if (puntaje > 0) halladas.push({ doc, puntaje });
  }
  halladas.sort((a, b) => b.puntaje - a.puntaje || a.doc.propuesta.id - b.doc.propuesta.id);

  // Con un solo ganador por ámbito, el tope por plan dejaría la lista en dos.
  const tope = soloGanadores && gobierna ? limite : 2;
  const porPlan = new Map<string, number>();
  const elegidas: PropuestaHallada[] = [];
  for (const { doc: { propuesta } } of halladas) {
    const van = porPlan.get(propuesta.slug) ?? 0;
    if (van >= tope) continue;
    porPlan.set(propuesta.slug, van + 1);
    elegidas.push(propuesta);
    if (elegidas.length === limite) break;
  }
  return elegidas;
}
