// Catálogo de elecciones que cubre el sitio. /elecciones, la portada y las
// listas viven sobre él: cada elección tiene su propio árbol de rutas, así que
// las URLs ya indexadas no cambian.
//
// Para la próxima elección: agregar la entrada con su fecha, cargar el padrón y
// poner conDatos en true. Mientras la fecha no haya pasado, eleccionVigente() la
// devuelve y la portada la anuncia arriba de todo; después queda como archivo.

export type EleccionId = "presidencial-2026" | "municipal-2026";

export interface Eleccion {
  id: EleccionId;
  nombre: string;
  /** Cómo llamamos a quien postula: "candidatos presidenciales" / "candidatos a alcalde" */
  cargo: string;
  /** Día de la votación, AAAA-MM-DD. */
  fecha: string;
  /** Qué pasó, en una o dos frases, cuando la elección ya terminó. */
  resultado?: string;
  resultadoFuente?: string;
  listaPath: string;
  versusPath: string;
  /** false = todavía sin padrón cargado */
  conDatos: boolean;
}

export const ELECCIONES: Eleccion[] = [
  {
    id: "municipal-2026",
    nombre: "Elecciones municipales 2026 en Lima",
    cargo: "candidatos a alcalde",
    fecha: "2026-10-04",
    resultado:
      "485 personas postularon a la alcaldía metropolitana y a 42 alcaldías distritales. Las nuevas autoridades asumen el 1 de enero de 2027.",
    listaPath: "/alcaldes",
    versusPath: "/alcaldes/versus",
    conDatos: true,
  },
  {
    id: "presidencial-2026",
    nombre: "Elecciones presidenciales 2026",
    cargo: "candidatos presidenciales",
    fecha: "2026-04-12",
    resultado:
      "Keiko Fujimori, de Fuerza Popular, ganó la segunda vuelta del 7 de junio con 50.135% de los votos válidos frente a Roberto Sánchez, de Juntos por el Perú. Gobierna el periodo 2026-2031.",
    resultadoFuente:
      "https://elperuano.pe/noticia/299509-elecciones-2026-jne-oficializa-proclamacion-de-keiko-fujimori-como-presidenta-electa",
    listaPath: "/candidato",
    versusPath: "/versus",
    conDatos: true,
  },
];

export const ELECCION_DEFAULT: EleccionId = "municipal-2026";

export function getEleccion(id: EleccionId): Eleccion {
  return ELECCIONES.find((e) => e.id === id) ?? ELECCIONES[0];
}

/** La elección con padrón cargado cuya votación todavía no termina, o null entre elecciones. */
export function eleccionVigente(ahora: number, elecciones: Eleccion[] = ELECCIONES): Eleccion | null {
  return elecciones.find((e) => e.conDatos && ahora < Date.parse(`${e.fecha}T17:00:00-05:00`)) ?? null;
}
