import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { CandidatosList } from "@/components/CandidatosList";
import { SinDatosEleccion } from "@/components/SinDatosEleccion";
import { obtenerResumenMunicipal } from "@/lib/candidatos-resumen";
import { DISTRITOS_LIMA, DISTRITO_BY_SLUG } from "@/lib/municipales";

// La elección terminó y ya no hay tareas programadas: los datos no cambian solos.
export const revalidate = 86400;

export function generateStaticParams() {
  return DISTRITOS_LIMA.map((d) => ({ distrito: d.slug }));
}

interface PageProps {
  params: Promise<{ distrito: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { distrito } = await params;
  const d = DISTRITO_BY_SLUG.get(distrito);
  if (!d) return { title: "Distrito no encontrado" };

  const title = `Candidatos a alcalde de ${d.nombre} 2026`;
  const description = `Candidatos a la alcaldía de ${d.nombre} en las elecciones municipales 2026, con sus propuestas oficiales y las noticias de su campaña.`;
  const url = `${SITE_URL}/alcaldes/distrito/${d.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url, languages: { "x-default": url, es: url } },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url },
  };
}

export default async function DistritoPage({ params }: PageProps) {
  const { distrito } = await params;
  const d = DISTRITO_BY_SLUG.get(distrito);
  if (!d) notFound();

  const candidatos = await obtenerResumenMunicipal(d.slug);

  return (
    <div className="contenedor py-8 sm:py-12">
      <Link prefetch={false} href="/alcaldes" className="enlace inline-flex min-h-11 items-center">Todos los distritos</Link>
      <h1 className="titular mt-3 text-4xl sm:text-5xl">
        {d.sinAlcaldiaPropia ? d.nombre : `Candidatos a alcalde de ${d.nombre} 2026`}
      </h1>

      {d.sinAlcaldiaPropia ? (
        <div className="mt-7">
          <SinDatosEleccion
            titulo="El Cercado no elige alcalde distrital"
            detalle="Lo administra la Municipalidad Metropolitana de Lima: sus votantes eligen la alcaldía provincial."
            ctaHref="/alcaldes"
            ctaLabel="Ver candidatos a Lima Metropolitana"
          />
        </div>
      ) : (
        <>
          <p className="my-7 flex flex-col gap-3 sm:flex-row">
            <Link prefetch={false} href={`/distrito/${d.slug}`} className="boton">Ver quién ganó</Link>
            <Link prefetch={false} href={`/alcaldes/versus?ambito=${d.slug}`} className="boton-2">Comparar dos candidaturas</Link>
          </p>
          {candidatos.length > 0 ? <CandidatosList candidatos={candidatos} basePath="/alcaldes" /> : <SinDatosEleccion />}
        </>
      )}
    </div>
  );
}
