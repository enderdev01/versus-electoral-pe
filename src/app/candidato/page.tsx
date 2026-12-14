import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { CandidatosList } from "@/components/CandidatosList";
import { SinDatosEleccion } from "@/components/SinDatosEleccion";
import { obtenerResumenCandidatos } from "@/lib/candidatos-resumen";
import { getEleccion } from "@/lib/elecciones";

// La elección terminó y ya no hay tareas programadas: los datos no cambian solos.
export const revalidate = 86400;

const ELECCION = getEleccion("presidencial-2026");

export const metadata: Metadata = {
  title: "Todos los Candidatos Presidenciales 2026",
  description:
    "Lista completa de los 36 candidatos presidenciales del Perú 2026 con registro de acusaciones, denuncias y sentencias.",
  alternates: {
    canonical: `${SITE_URL}/candidato`,
    languages: {
      "x-default": `${SITE_URL}/candidato`,
      es: `${SITE_URL}/candidato`,
    },
  },
  openGraph: {
    title: `Candidatos Presidenciales 2026 | ${SITE_NAME}`,
    description:
      "Lista completa de los 36 candidatos presidenciales del Perú 2026 con registro de acusaciones, denuncias y sentencias.",
    url: `${SITE_URL}/candidato`,
  },
};

export default async function CandidatosPage() {
  let candidatos: Awaited<ReturnType<typeof obtenerResumenCandidatos>> = [];

  try {
    // Explícito a propósito: ELECCION_DEFAULT es municipal-2026, así que omitir
    // el filtro llenaba esta página con los 485 postulantes a alcaldía.
    candidatos = await obtenerResumenCandidatos({ eleccion: "presidencial-2026" });
  } catch {
    // DB not ready
  }

  return (
    <div className="contenedor py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Candidatos presidenciales 2026</h1>
      <p className="mt-4 max-w-2xl text-lg text-tinta-2">{ELECCION.resultado}</p>
      <p className="my-7">
        <Link prefetch={false} href={ELECCION.versusPath} className="boton-2 max-sm:w-full">Comparar dos candidatos</Link>
      </p>
      {candidatos.length > 0 ? (
        <CandidatosList candidatos={candidatos} />
      ) : (
        <SinDatosEleccion titulo="No pudimos cargar la lista" detalle="Es un problema nuestro. Vuelve a intentarlo en unos minutos." />
      )}
    </div>
  );
}
