import { diaEnLima } from "./fecha";
import { PERIODO } from "./periodo";

export interface Hito {
  /** AAAA-MM-DD; ordena la lista. */
  fecha: string;
  /** Cómo se lee la fecha cuando todavía no es exacta. */
  fechaTexto?: string;
  titulo: string;
  detalle: string;
  href?: string;
}

/**
 * Fechas que le importan a quien ya votó. Para una elección nueva se agregan
 * aquí su votación y su fecha de asunción; lo que pasó deja de mostrarse solo.
 */
export const HITOS: Hito[] = [
  {
    fecha: PERIODO.inicio,
    titulo: "Asumen los nuevos alcaldes",
    detalle: "Empieza el periodo municipal 2027-2030 en Lima y sus distritos.",
    href: "/distrito",
  },
  {
    fecha: "2027-04-10",
    titulo: "100 días de gestión",
    detalle: "Buen momento para pedir cuentas: qué empezó y qué sigue en el papel.",
    href: "/guias/pedir-informacion",
  },
  {
    fecha: "2028-06-01",
    fechaTexto: "Junio de 2028",
    titulo: "Se puede pedir el kit de revocatoria",
    detalle: "La ley lo permite desde junio del segundo año de mandato.",
    href: "/guias/revocatoria",
  },
  {
    fecha: "2029-06-10",
    titulo: "Consulta de revocatoria",
    detalle: "Segundo domingo de junio del tercer año, donde se hayan reunido las firmas.",
    href: "/guias/revocatoria",
  },
  {
    fecha: "2030-10-01",
    fechaTexto: "Octubre de 2030",
    titulo: "Próximas elecciones municipales",
    detalle: "Fecha prevista. El archivo de 2026 servirá para comparar promesas con resultados.",
    href: "/elecciones",
  },
  {
    fecha: "2031-04-13",
    titulo: "Próximas elecciones generales",
    detalle: "La ley las fija cada cinco años, el segundo domingo de abril.",
    href: "/elecciones",
  },
];

export function proximosHitos(ahora: number, cuantos = HITOS.length): Hito[] {
  const hoy = diaEnLima(ahora);
  return HITOS.filter((h) => h.fecha >= hoy).slice(0, cuantos);
}
