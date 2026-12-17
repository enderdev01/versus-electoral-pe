import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Compartir } from "@/components/Compartir";
import { fechaLarga } from "@/lib/fecha";
import { GUIAS, guiaPorSlug } from "@/lib/guias";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Las guías viajan con el despliegue: no cambian solas.
export const revalidate = 86400;
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return GUIAS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const guia = guiaPorSlug((await params).slug);
  if (!guia) return { title: "Guía no encontrada" };
  const url = `${SITE_URL}/guias/${guia.slug}`;
  return {
    title: guia.titulo,
    description: guia.resumen,
    alternates: { canonical: url },
    openGraph: { type: "article", title: guia.titulo, description: guia.resumen, url },
  };
}

export default async function GuiaPage({ params }: PageProps) {
  const guia = guiaPorSlug((await params).slug);
  if (!guia) notFound();

  const datos = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guia.titulo,
    description: guia.resumen,
    dateModified: guia.revisada,
    inLanguage: "es-PE",
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  return (
    // El texto se queda en un ancho cómodo de leer, pero arranca donde empiezan todas las páginas.
    <article className="contenedor py-8 *:max-w-3xl sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos) }} />
      <Link prefetch={false} href="/guias" className="enlace inline-flex min-h-11 items-center">Todas las guías</Link>
      <h1 className="titular mt-3 text-4xl sm:text-5xl">{guia.titulo}</h1>
      <p className="mt-5 text-xl leading-relaxed">{guia.resumen}</p>

      {guia.secciones.map((s) => (
        <section key={s.titulo} className="mt-10">
          <h2 className="titular text-2xl sm:text-3xl">{s.titulo}</h2>
          {s.parrafos?.map((p) => (
            <p key={p} className="mt-3 text-lg leading-relaxed">{p}</p>
          ))}
          {s.pasos && (
            <ul className="mt-3 list-disc space-y-2.5 pl-5 text-lg leading-relaxed marker:text-rojo">
              {s.pasos.map((p) => (
                <li key={p} className="pl-1">{p}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <section className="mt-12 border-t border-linea pt-6">
        <h2 className="font-bold">Fuentes</h2>
        <ul className="mt-1">
          {guia.fuentes.map((f) => (
            <li key={f.url}>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="enlace inline-flex min-h-11 items-center">{f.texto}</a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-tinta-2">Revisada el {fechaLarga(guia.revisada)}. Es información general, no asesoría legal.</p>
        <div className="mt-6"><Compartir texto={guia.titulo} /></div>
      </section>
    </article>
  );
}
