/**
 * Fechas en hora de Lima (UTC-5, sin horario de verano), con nombres propios en
 * vez de Intl para que servidor y navegador escriban siempre lo mismo.
 */
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const DESFASE_LIMA_MS = 5 * 60 * 60 * 1000;

function enLima(instante: number): Date {
  return new Date(instante - DESFASE_LIMA_MS);
}

/** "14 de diciembre de 2026". Acepta AAAA-MM-DD, que ya es una fecha de Lima. */
export function fechaLarga(fecha: string): string {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return `${dia} de ${MESES[mes - 1]} de ${anio}`;
}

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

/** "Lunes 14 de diciembre", desde AAAA-MM-DD. */
export function fechaConDia(fecha: string): string {
  const d = new Date(fecha);
  return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
}

/** "03:57", en Lima. */
export function horaEnLima(instante: number): string {
  return enLima(instante).toISOString().slice(11, 16);
}

/** AAAA-MM-DD del instante dado, en Lima. */
export function diaEnLima(instante: number): string {
  return enLima(instante).toISOString().slice(0, 10);
}

/** "14 dic, 03:57" */
export function fechaCorta(instante: number): string {
  const d = enLima(instante);
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()].slice(0, 3)}, ${horaEnLima(instante)}`;
}

/** "14 dic 2026" para las noticias del archivo, guardadas como medianoche UTC; null si no tienen fecha. */
export function fechaArchivo(iso: string | null): string | null {
  const d = new Date(iso ?? NaN);
  return isNaN(d.getTime()) ? null : `${d.getUTCDate()} ${MESES[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`;
}

/** Días calendario que faltan hasta una fecha AAAA-MM-DD; 0 si es hoy, negativo si pasó. */
export function diasHasta(fecha: string, ahora: number): number {
  return Math.round((Date.parse(fecha) - Date.parse(diaEnLima(ahora))) / 86_400_000);
}
