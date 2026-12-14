import { normalize } from "./normalize";

/**
 * Buscador por palabras de las propuestas oficiales. Es puro y recibe sus datos:
 * el mismo código responde en el servidor y en el navegador (buscador.worker.ts).
 * No importes aquí planes-gobierno: metería 5 MB en el paquete del cliente.
 */

export interface PropuestaHallada {
  id: number;
  dimension: string;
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
  /** Ámbito que elige alcalde: un distrito o lima-metropolitana. */
  ambito?: string;
  soloGanadores?: boolean;
  limite?: number;
}

export interface PlanIndice {
  candidato: string;
  partido: string;
  slug: string;
  ambito: string;
  lugar: string;
  gano: boolean;
}

/** [id, posición del plan, dimensión, objetivo, meta, palabras del problema] */
export type FilaIndice = [number, number, string, string, string | null, string];

export interface IndicePlanes {
  planes: PlanIndice[];
  filas: FilaIndice[];
}

/** Valor de ?distrito= para buscar en toda Lima aunque la pregunta nombre un distrito. */
export const TODOS = "todos";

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
  limpieza: ["residuo", "basura"],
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

/** Otros nombres con que la gente llama a un distrito, ya normalizados. */
const APODOS: Record<string, string[]> = {
  "san-juan-de-lurigancho": ["sjl"],
  "san-martin-de-porres": ["smp"],
  "san-juan-de-miraflores": ["sjm"],
  "villa-maria-del-triunfo": ["vmt"],
  "villa-el-salvador": ["ves"],
  "santiago-de-surco": ["surco"],
  "magdalena-del-mar": ["magdalena"],
  lurigancho: ["chosica"],
};

/** Recorte de plurales, suficiente para emparejar "parques" con "parque". */
function raiz(palabra: string): string {
  if (palabra.length > 5 && palabra.endsWith("es") && !"aeiou".includes(palabra.at(-3)!)) return palabra.slice(0, -2);
  if (palabra.length > 3 && palabra.endsWith("s")) return palabra.slice(0, -1);
  return palabra;
}

export function palabras(texto: string): string[] {
  return normalize(texto)
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length > 2 && !VACIAS.has(p))
    .map(raiz);
}

/** "limpieza en el rimac" ya dice dónde. Gana el nombre más largo: San Juan de Lurigancho antes que Lurigancho. */
export function detectarLugar(pregunta: string, lugares: ReadonlyArray<{ slug: string; lugar: string }>): string | null {
  const texto = ` ${normalize(pregunta).replace(/[^a-z0-9]+/g, " ")} `;
  let mejor: { slug: string; largo: number } | null = null;
  for (const { slug, lugar } of lugares) {
    for (const nombre of [normalize(lugar), ...(APODOS[slug] ?? [])]) {
      if (nombre.length > (mejor?.largo ?? 0) && texto.includes(` ${nombre} `)) mejor = { slug, largo: nombre.length };
    }
  }
  return mejor?.slug ?? null;
}

export interface Hallazgo {
  fuentes: PropuestaHallada[];
  /** Raíces buscadas, para resaltarlas en el texto. */
  terminos: string[];
}

export type Buscador = (pregunta: string, filtro?: FiltroPropuestas) => Hallazgo;

export function crearBuscador({ planes, filas }: IndicePlanes): Buscador {
  const frecuencia = new Map<string, number>();
  // Peso de cada palabra: cuenta más en el objetivo que en el problema o la meta.
  const pesos = filas.map(([, , , objetivo, meta, problema]) => {
    const peso = new Map<string, number>();
    for (const palabra of new Set(palabras(objetivo))) peso.set(palabra, 3);
    for (const palabra of problema.split(" ")) if (palabra) peso.set(palabra, (peso.get(palabra) ?? 0) + 1.5);
    for (const palabra of new Set(palabras(meta ?? ""))) peso.set(palabra, (peso.get(palabra) ?? 0) + 1);
    for (const palabra of peso.keys()) frecuencia.set(palabra, (frecuencia.get(palabra) ?? 0) + 1);
    return peso;
  });

  /** Una palabra a medio escribir vale por la más común que empieza igual: "segur" es seguridad. */
  function completar(palabra: string): string {
    if (frecuencia.has(palabra) || SINONIMOS[palabra]) return palabra;
    let mejor = palabra;
    let veces = 0;
    for (const [otra, n] of frecuencia) if (n > veces && otra.startsWith(palabra)) [mejor, veces] = [otra, n];
    return mejor;
  }

  const propuesta = (i: number): PropuestaHallada => {
    const [id, p, dimension, objetivo, meta] = filas[i];
    const { candidato, partido, slug, lugar, gano } = planes[p];
    return { id, dimension, objetivo, meta, candidato, partido, slug, lugar, gano };
  };

  return (pregunta, { ambito, soloGanadores = false, limite = 12 } = {}) => {
    const buscadas = palabras(pregunta);
    // Si ya se filtra por el distrito, su nombre no es un tema.
    const lugar = planes.find((p) => p.ambito === ambito)?.lugar;
    const nombre = new Set(lugar ? [...palabras(lugar), ...(APODOS[ambito!] ?? [])] : []);
    const temas = buscadas.filter((p) => !nombre.has(p)).map(completar);
    const soloLugar = temas.length === 0 && buscadas.length > 0;

    const terminos = new Map<string, number>();
    for (const palabra of temas) {
      terminos.set(palabra, 1);
      for (const otra of SINONIMOS[palabra] ?? []) if (!terminos.has(raiz(otra))) terminos.set(raiz(otra), 0.6);
    }
    if (terminos.size === 0 && !soloLugar) return { fuentes: [], terminos: [] };

    const halladas: Array<{ i: number; puntaje: number }> = [];
    for (let i = 0; i < filas.length; i++) {
      const plan = planes[filas[i][1]];
      if (ambito && plan.ambito !== ambito) continue;
      if (soloGanadores && !plan.gano) continue;
      // Solo el nombre de un distrito: sus propuestas, primero las de quien ganó.
      let puntaje = soloLugar ? (plan.gano ? 2 : 1) : 0;
      for (const [palabra, peso] of terminos) {
        const enFila = pesos[i].get(palabra);
        if (enFila) puntaje += peso * enFila * Math.log(1 + filas.length / frecuencia.get(palabra)!);
      }
      if (puntaje > 0) halladas.push({ i, puntaje });
    }
    halladas.sort((a, b) => b.puntaje - a.puntaje || filas[a.i][0] - filas[b.i][0]);

    // Como máximo dos por plan, para no repetir a uno solo; con un único ganador no aplica.
    const tope = soloGanadores && ambito ? limite : 2;
    const porPlan = new Map<number, number>();
    const fuentes: PropuestaHallada[] = [];
    for (const { i } of halladas) {
      const plan = filas[i][1];
      const van = porPlan.get(plan) ?? 0;
      if (van >= tope) continue;
      porPlan.set(plan, van + 1);
      fuentes.push(propuesta(i));
      if (fuentes.length === limite) break;
    }
    return { fuentes, terminos: [...terminos.keys()] };
  };
}

/** Parte un texto en trozos y dice cuáles son una palabra buscada. */
export function resaltar(texto: string, terminos: string[]): Array<{ texto: string; marcado: boolean }> {
  const buscadas = new Set(terminos);
  const trozos: Array<{ texto: string; marcado: boolean }> = [];
  for (const trozo of texto.split(/([\p{L}\p{N}]+)/u)) {
    if (!trozo) continue;
    const marcado = trozo.length > 2 && buscadas.has(raiz(normalize(trozo)));
    const previo = trozos.at(-1);
    if (previo && !marcado && !previo.marcado) previo.texto += trozo;
    else trozos.push({ texto: trozo, marcado });
  }
  return trozos;
}
