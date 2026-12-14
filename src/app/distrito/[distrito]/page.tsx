import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CandidatoAvatar } from "@/components/CandidatoAvatar";
import { Casilla } from "@/components/Casilla";
import { Compartir } from "@/components/Compartir";
import { RecordarDistrito } from "@/components/MiDistritoGuardado";
import { Promesas, type PromesaView } from "@/components/Promesas";
import { ResultRows } from "@/components/ExitPollResults";
import { autoridadDe, type Autoridad } from "@/lib/autoridades";
import { diaEnLima, fechaLarga } from "@/lib/fecha";
import { AMBITO_PROVINCIAL, DISTRITO_BY_SLUG, DISTRITOS_LIMA } from "@/lib/municipales";
import { PERIODO } from "@/lib/periodo";
import { avanceDe, estadoInicial, ETIQUETA_ESTADO } from "@/lib/seguimiento";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { metaLegible } from "@/lib/temas-plan";

// Un día: los datos viajan con el despliegue, pero el estado de las promesas cambia al asumir.
export const revalidate = 86400;

interface PageProps {
  params: Promise<{ distrito: string }>;
}

export function generateStaticParams() {
  return [AMBITO_PROVINCIAL, ...DISTRITOS_LIMA.map((d) => d.slug)].map((distrito) => ({ distrito }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { distrito } = await params;
  const a = autoridadDe(distrito);
  if (!a) return { title: "Distrito no encontrado" };
  const title = `Alcaldía de ${a.lugar} ${PERIODO.texto}: quién ganó y qué prometió`;
  const description = a.plan
    ? `${a.nombre} (${a.partido}). Las ${a.plan.propuestas.length} promesas del plan oficial para ${a.lugar}, con sus metas, y el resultado de la ONPE.`
    : `${a.nombre} (${a.partido}). Resultado oficial de la ONPE en ${a.lugar}.`;
  const url = `${SITE_URL}/distrito/${a.ambito}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url },
  };
}

function promesasDe(a: Autoridad, hoy: string): PromesaView[] {
  return (a.plan?.propuestas ?? []).map((p) => {
    const avance = avanceDe(p.jneId);
    return {
      id: p.jneId,
      dimension: p.dimension,
      objetivo: p.objetivo,
      problema: p.problema,
      meta: metaLegible(p),
      indicador: p.indicador,
      estado: avance ? ETIQUETA_ESTADO[avance.estado] : estadoInicial(hoy),
      cumplida: avance?.estado === "cumplida",
      avance: avance && { nota: avance.nota, fuente: avance.fuente, fecha: fechaLarga(avance.fecha) },
    };
  });
}

async function hoyAlRegenerar(): Promise<string> {
  return diaEnLima(Date.now());
}

export default async function DistritoPage({ params }: PageProps) {
  const { distrito } = await params;
  const a = autoridadDe(distrito);
  if (!a) notFound();

  const hoy = await hoyAlRegenerar();
  const cercado = DISTRITO_BY_SLUG.get(distrito)?.sinAlcaldiaPropia;
  const metropolitana = a.ambito === AMBITO_PROVINCIAL;
  const promesas = promesasDe(a, hoy);
  const cumplidas = promesas.filter((p) => p.cumplida).length;
  const porcentaje = a.porcentaje.toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <>
      <RecordarDistrito slug={a.ambito} />
      <section className="border-b border-linea bg-hoja">
        <div className="contenedor py-8 sm:py-12">
          <Link prefetch={false} href="/distrito" className="enlace inline-flex min-h-11 items-center">Cambiar de distrito</Link>
          <h1 className="titular mt-2 text-5xl sm:text-6xl">{a.lugar}</h1>
          {cercado && (
            <p className="mt-3 max-w-2xl text-lg">El Cercado no elige alcalde distrital: lo gobierna la Municipalidad Metropolitana.</p>
          )}

          <div className="mt-6 flex items-start gap-4 sm:items-center sm:gap-6">
            {a.vacante ? (
              <Casilla className="size-20 sm:size-32" />
            ) : (
              <CandidatoAvatar slug={a.ficha ?? ""} nombre={a.nombre} size={128} className="max-sm:size-20!" />
            )}
            <div className="min-w-0">
              <p className="text-tinta-2">{a.estado}</p>
              <h2 className="titular mt-1 text-2xl sm:text-3xl">{a.nombre}</h2>
              <p className="mt-1 text-lg">{a.partido}</p>
              <p className="mt-2 text-tinta-2">
                {hoy < PERIODO.inicio ? `El periodo empieza el ${fechaLarga(PERIODO.inicio)}.` : `Periodo ${PERIODO.texto}.`}{" "}
                La lista obtuvo {porcentaje}% de los votos válidos.
              </p>
            </div>
          </div>
          {a.nota && <p className="mt-6 max-w-3xl rounded-lg bg-cedula p-4">{a.nota}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Compartir
              texto={
                promesas.length > 0
                  ? `Estas son las ${promesas.length} promesas para ${a.lugar}. Mira cuáles se cumplen:`
                  : `Así quedó la elección en ${a.lugar}:`
              }
            />
            <a href={a.fuente} target="_blank" rel="noopener noreferrer" className="enlace inline-flex min-h-11 items-center">Ver la fuente</a>
            {a.ficha && (
              <Link prefetch={false} href={`/alcaldes/${a.ficha}`} className="enlace inline-flex min-h-11 items-center">Noticias sobre esta persona</Link>
            )}
          </div>
        </div>
      </section>

      <section className="contenedor py-12 sm:py-16">
        <h2 className="titular text-3xl sm:text-4xl">Lo que prometió</h2>
        {promesas.length > 0 ? (
          <>
            <p className="mb-6 mt-3 max-w-2xl text-lg text-tinta-2">
              {a.planDe
                ? `Es el plan que la lista de ${a.partido} registró en el JNE cuando la encabezaba ${a.planDe}. `
                : "Es su plan de gobierno, tal como está registrado en el JNE. "}
              {cumplidas} de {promesas.length} casillas marcadas. Solo se marca una cuando hay una fuente pública que lo pruebe.
            </p>
            <Promesas promesas={promesas} />
            <p className="mt-5 flex flex-wrap gap-x-6">
              {a.plan?.pdfUrl && (
                <a href={a.plan.pdfUrl} target="_blank" rel="noopener noreferrer" className="enlace inline-flex min-h-11 items-center">Plan completo en el JNE (PDF)</a>
              )}
              <Link prefetch={false} href="/guias/pedir-informacion" className="enlace inline-flex min-h-11 items-center">Cómo pedir cuentas</Link>
            </p>
          </>
        ) : (
          <p className="mt-3 max-w-2xl text-lg text-tinta-2">
            La lista ganadora no figuraba en el registro del JNE que consultamos el 31 de julio de 2026, así que todavía no
            tenemos su plan. Puedes buscarlo en la{" "}
            <a href="https://plataformahistorico.jne.gob.pe/" target="_blank" rel="noopener noreferrer" className="enlace">Plataforma Electoral</a>.
          </p>
        )}
      </section>

      <section className="border-y border-linea bg-hoja">
        <div className="contenedor grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            <h2 className="titular text-3xl sm:text-4xl">Cómo votó {a.lugar}</h2>
            <p className="mt-3 text-tinta-2">Votos de cada lista, con el nombre de la persona o del partido que publicó la ONPE, 100% de las actas.</p>
            <ResultRows filas={a.resultados.filas.slice(0, 5)} />
          </div>
          <div>
            <h2 className="titular text-3xl sm:text-4xl">Sigue explorando</h2>
            <ul className="mt-4">
              {[
                [metropolitana ? "/alcaldes" : `/alcaldes/distrito/${a.ambito}`, "Todos los candidatos de 2026"],
                [`/a-ciegas?distrito=${a.ambito}`, "Versus a ciegas con sus propuestas"],
                [`/preguntar?distrito=${a.ambito}`, "Preguntar a sus planes"],
                ["/guias/quien-asume", "Por qué el más votado no siempre asume"],
              ].map(([href, texto]) => (
                <li key={href} className="border-t border-linea first:border-t-0">
                  <Link prefetch={false} href={href} className="flex min-h-13 items-center py-2 text-lg font-semibold underline-offset-4 hover:underline">
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
