import type { Metadata } from "next";
import { NoticiasPorTema } from "@/components/NoticiasPorTema";
import { fechaCorta } from "@/lib/fecha";
import { SITE_URL } from "@/lib/site";
import { obtenerTitulares } from "@/lib/titulares";

// isr-budget-ok: los titulares cambian cada hora y es una sola ruta, unas 720 escrituras al mes.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Noticias de política y municipios de hoy en Perú",
  description:
    "Los titulares de política, municipios, Congreso y elecciones de cuatro medios peruanos, en una sola lista y con enlace a cada nota.",
  alternates: { canonical: `${SITE_URL}/noticias` },
};

async function ahoraAlRegenerar(): Promise<number> {
  return Date.now();
}

export default async function NoticiasPage() {
  const [titulares, ahora] = await Promise.all([obtenerTitulares(), ahoraAlRegenerar()]);
  return (
    <div className="contenedor py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Noticias</h1>
      <p className="mt-4 max-w-2xl text-lg text-tinta-2">
        Qué pasa en la política peruana, contado por El Comercio, Correo, La República y Perú21. Aquí ves lo esencial; la nota completa
        se abre en su medio.
      </p>
      {titulares.length > 0 ? (
        <NoticiasPorTema titulares={titulares} />
      ) : (
        <p className="mt-8 text-lg">Los medios no respondieron en la última actualización. Vuelve a intentarlo en una hora.</p>
      )}
      <p className="mt-8 text-sm text-tinta-2">Actualizado el {fechaCorta(ahora)}. Se renueva cada hora.</p>
    </div>
  );
}
