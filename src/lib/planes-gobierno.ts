import data from "./planes-gobierno-data.json";

export const DIMENSIONES_PLAN = ["SOCIAL", "ECONOMICA", "AMBIENTAL", "INSTITUCIONAL"] as const;

export interface PropuestaView {
  jneId: number;
  dimension: string;
  problema: string;
  objetivo: string;
  indicador: string | null;
  meta: string | null;
  orden: number;
}

export interface PlanGobiernoView {
  jneId: number;
  expediente: string;
  fuenteUrl: string;
  pdfUrl: string | null;
  fechaRegistro: string | null;
  fechaResumen: string | null;
  propuestas: PropuestaView[];
}

/** Planes municipales del JNE por slug de candidato. Solo en el servidor: el JSON pesa 5 MB. */
export const PLANES = data.planes as Record<string, PlanGobiernoView>;

export const METADATA_PLANES = data.metadata;

export function obtenerPlanGobierno(slug: string): PlanGobiernoView | null {
  return Object.hasOwn(PLANES, slug) ? PLANES[slug] : null;
}
