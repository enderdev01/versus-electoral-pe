import data from "./seguimiento-data.json";
import { PERIODO } from "./periodo";

/**
 * Seguimiento de promesas. Crece con los años: cada vez que hay evidencia se
 * agrega una entrada en seguimiento-data.json, con el jneId de la propuesta:
 *
 *   "394947": {
 *     "estado": "en-marcha",
 *     "nota": "Se adjudicó la compra de 2 mil luminarias.",
 *     "fuente": "https://…",
 *     "fecha": "2027-06-10"
 *   }
 *
 * Sin entrada, la promesa se muestra sin evidencia. Nunca se marca sin fuente
 * (lo comprueba tests/seguimiento.test.ts).
 */
export type EstadoPromesa = "en-marcha" | "cumplida" | "incumplida";

export interface Avance {
  estado: EstadoPromesa;
  nota: string;
  fuente: string;
  /** AAAA-MM-DD de la fuente. */
  fecha: string;
}

export const ETIQUETA_ESTADO: Record<EstadoPromesa, string> = {
  "en-marcha": "En marcha",
  cumplida: "Cumplida",
  incumplida: "Incumplida",
};

export const SEGUIMIENTO = data as Record<string, Avance>;

export function avanceDe(jneId: number): Avance | null {
  return SEGUIMIENTO[jneId] ?? null;
}

/** Lo que se muestra mientras no hay evidencia cargada. */
export function estadoInicial(hoy: string): string {
  return hoy < PERIODO.inicio ? "Aún no empieza" : "Sin evidencia todavía";
}
