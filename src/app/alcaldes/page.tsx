import type { Metadata } from "next";
import Link from "next/link";
import { CandidatosList } from "@/components/CandidatosList";
import { SinDatosEleccion } from "@/components/SinDatosEleccion";
import { obtenerResumenMunicipal } from "@/lib/candidatos-resumen";
import { getEleccion } from "@/lib/elecciones";
import { fechaLarga } from "@/lib/fecha";
import { AMBITO_PROVINCIAL, DISTRITOS_LIMA, POSTULANTES_POR_AMBITO } from "@/lib/municipales";
import { SITE_URL, SITE_NAME } from "@/lib/site";

// La elección terminó y ya no hay tareas programadas: los datos no cambian solos.
export const revalidate = 86400;

const ELECCION = getEleccion("municipal-2026");

export const metadata: Metadata = {
  title: "Candidatos a Alcalde de Lima 2026",
  description:
    "Candidatos a la alcaldía de Lima Metropolitana y a las 42 alcaldías distritales en las elecciones municipales 2026, con sus propuestas y noticias.",
  alternates: {
    canonical: `${SITE_URL}/alcaldes`,
    languages: {
      "x-default": `${SITE_URL}/alcaldes`,
      es: `${SITE_URL}/alcaldes`,
    },
  },
  openGraph: {
    title: `Candidatos a Alcalde 2026 | ${SITE_NAME}`,
    description:
      "Candidatos a la alcaldía de Lima Metropolitana y sus distritos en las elecciones municipales 2026.",
    url: `${SITE_URL}/alcaldes`,
  },
};

export default async function AlcaldesPage() {
  const candidatos = await obtenerResumenMunicipal(AMBITO_PROVINCIAL);

  return (
    <div className="contenedor py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Candidatos a la alcaldía de Lima 2026</h1>
      <p className="mb-7 mt-4 max-w-2xl text-lg text-tinta-2">
        Quienes postularon a Lima Metropolitana en la elección del {fechaLarga(ELECCION.fecha)}, con su plan oficial y las noticias de su campaña.
      </p>
      <p className="mb-8 flex flex-col gap-3 sm:flex-row">
        <Link prefetch={false} href="/distrito/lima-metropolitana" className="boton">Ver quién ganó</Link>
        <Link prefetch={false} href={ELECCION.versusPath} className="boton-2">Comparar dos candidaturas</Link>
      </p>

      {candidatos.length > 0 ? <CandidatosList candidatos={candidatos} basePath="/alcaldes" /> : <SinDatosEleccion />}

      <h2 className="titular mt-16 text-3xl sm:text-4xl">Candidatos por distrito</h2>
      <ul className="mt-5 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {DISTRITOS_LIMA.map((d) => {
          const total = POSTULANTES_POR_AMBITO.get(d.slug) ?? 0;
          return (
            <li key={d.slug} className="border-t border-linea">
              <Link
                prefetch={false}
                href={`/alcaldes/distrito/${d.slug}`}
                className="group flex min-h-13 items-center justify-between gap-3 py-2"
              >
                <span className="font-semibold underline-offset-4 group-hover:underline">{d.nombre}</span>
                {total > 0 && <span className="text-sm tabular-nums text-tinta-2">{total}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
