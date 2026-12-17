import type { Metadata } from "next";
import Link from "next/link";
import { ExitPollResults } from "@/components/ExitPollResults";
import { Hitos } from "@/components/Hitos";
import { HomeSearch } from "@/components/HomeSearch";
import { OfficialCount } from "@/components/OfficialCount";
import { proximosHitos } from "@/lib/calendario";
import { buildConteoOficialView } from "@/lib/conteo-oficial";
import { ELECCIONES } from "@/lib/elecciones";
import { buildExitPollView, EXIT_POLL_AMBITO, EXIT_POLL_DEFAULT } from "@/lib/exit-poll";
import { diaEnLima, fechaLarga } from "@/lib/fecha";
import { buildHomeSearchIndex } from "@/lib/home-search";
import { SITE_URL } from "@/lib/site";

// Las elecciones de 2026 terminaron: los datos no cambian solos.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Elecciones 2026 en Perú: candidatos, planes y resultados",
  description:
    "Archivo de las elecciones presidenciales y municipales de 2026: candidatos, planes de gobierno, noticias y resultados oficiales de la ONPE en Lima.",
  alternates: { canonical: `${SITE_URL}/elecciones` },
};

async function ahoraAlRegenerar(): Promise<number> {
  return Date.now();
}

export default async function EleccionesPage() {
  const ahora = await ahoraAlRegenerar();
  // Vacío fuera de temporada; en una noche electoral basta con cargar las filas en exit-poll.ts.
  const bocaDeUrna = buildExitPollView();
  const conteo = buildConteoOficialView();

  return (
    <div className="contenedor py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Elecciones</h1>
      <p className="mt-4 max-w-2xl text-lg text-tinta-2">
        Todo lo que reunimos en 2026 sigue aquí, y aquí empezará la próxima elección.
      </p>
      <div className="mt-7 max-w-2xl">
        <HomeSearch index={buildHomeSearchIndex()} />
      </div>

      <ul className="mt-12 grid gap-x-12 md:grid-cols-2">
        {ELECCIONES.map((e) => (
          <li key={e.id} className="border-t-2 border-tinta py-6">
            <h2 className="titular text-2xl sm:text-3xl">{e.nombre}</h2>
            <p className="mt-2 text-tinta-2">Votación: {fechaLarga(e.fecha)}</p>
            <p className="mt-2 text-lg">
              {e.resultado}{" "}
              {e.resultadoFuente && (
                <a href={e.resultadoFuente} target="_blank" rel="noopener noreferrer" className="enlace">Ver la fuente</a>
              )}
            </p>
            <p className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link prefetch={false} href={e.listaPath} className="boton">Ver candidatos</Link>
              <Link prefetch={false} href={e.versusPath} className="boton-2">Comparar dos</Link>
            </p>
          </li>
        ))}
      </ul>

      <section className="mt-12 rounded-xl bg-cedula p-5 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
        <div>
          <h2 className="titular text-2xl sm:text-3xl">Versus a ciegas</h2>
          <p className="mt-2 max-w-xl text-lg">Elige entre propuestas reales sin ver de quién son y descubre a quién elegiste.</p>
        </div>
        <Link prefetch={false} href="/a-ciegas" className="boton mt-5 shrink-0 max-sm:w-full sm:mt-0">Jugar</Link>
      </section>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <section>
          <h2 className="titular mb-5 text-3xl sm:text-4xl">Resultados oficiales en Lima</h2>
          {conteo && <OfficialCount conteo={conteo} />}
          {bocaDeUrna.length > 0 && (
            <div className="mt-6">
              <ExitPollResults sources={bocaDeUrna} defaultSource={EXIT_POLL_DEFAULT} ambito={EXIT_POLL_AMBITO} />
            </div>
          )}
        </section>
        <section>
          <h2 className="titular text-3xl sm:text-4xl">Lo que viene</h2>
          <Hitos hitos={proximosHitos(ahora)} hoy={diaEnLima(ahora)} />
        </section>
      </div>
    </div>
  );
}
