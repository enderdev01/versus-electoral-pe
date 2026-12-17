"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GRAVEDAD, type GravedadKey } from "@/lib/candidatos";
import type { ConteoStanding } from "@/lib/conteo-oficial";
import type { ExitPollStanding } from "@/lib/exit-poll";
import { useParametro } from "@/lib/mi-distrito";
import { normalize } from "@/lib/normalize";
import type { PlanGobiernoView } from "@/lib/planes-gobierno";
import { CandidatoAvatar } from "./CandidatoAvatar";
import { NoticiaItem } from "./NoticiaItem";
import { PlanGobierno } from "./PlanGobierno";
import { openSmartlinkOnce } from "./SmartlinkLink";

const ETAPAS = Object.keys(GRAVEDAD) as GravedadKey[];

/** Tope con el que las páginas piden noticias a la base; hay candidatos con miles. */
const LIMITE_FICHA = 200;

/** Se muestran de a pocas. */
const POR_PAGINA = 12;

interface NoticiaView {
  id: number;
  titulo: string;
  descripcion: string;
  url: string;
  fuente: string;
  gravedad: string;
  fechaNoticia: string | null;
}

interface CandidatoDetalleClientProps {
  slug: string;
  nombre: string;
  partido: string;
  /** A qué postuló, p. ej. "Alcaldía de Miraflores". */
  postulacion: string;
  gravedadCounts: Record<string, number>;
  noticias: NoticiaView[];
  planGobierno?: PlanGobiernoView | null;
  volver: { href: string; texto: string };
  compareHref?: string;
  /** Solo si encabezó la lista ganadora: la página donde se siguen sus promesas. */
  seguimientoHref?: string;
  exitPoll?: ExitPollStanding[];
  conteo?: ConteoStanding | null;
}

const pct = (n: number) => `${n.toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

export function CandidatoDetalleClient({
  slug,
  nombre,
  partido,
  postulacion,
  gravedadCounts,
  noticias,
  planGobierno = null,
  volver,
  compareHref,
  seguimientoHref,
  exitPoll = [],
  conteo = null,
}: CandidatoDetalleClientProps) {
  // undefined: sin tocar, manda el ?gravedad= del enlace. Se lee en el navegador
  // para que las ~520 fichas sigan siendo estáticas y salgan de la CDN.
  const [elegida, setElegida] = useState<GravedadKey | null | undefined>(undefined);
  const enlazada = useParametro("gravedad");
  const etapa = elegida !== undefined ? elegida : (ETAPAS.find((e) => e === enlazada) ?? null);
  const [busqueda, setBusqueda] = useState("");
  const [visibles, setVisibles] = useState(POR_PAGINA);

  const filtradas = useMemo(() => {
    const q = normalize(busqueda.trim());
    return noticias.filter(
      (n) => (!etapa || n.gravedad === etapa) && (!q || normalize(`${n.titulo} ${n.descripcion} ${n.fuente}`).includes(q))
    );
  }, [noticias, etapa, busqueda]);

  function filtrar(nueva: GravedadKey | null) {
    setElegida(nueva);
    setVisibles(POR_PAGINA);
  }

  return (
    <div className="contenedor py-8 sm:py-12">
      <Link prefetch={false} href={volver.href} className="enlace inline-flex min-h-11 items-center">{volver.texto}</Link>

      <div className="mt-3 flex items-start gap-4 sm:items-center sm:gap-6">
        <CandidatoAvatar slug={slug} nombre={nombre} size={128} className="max-sm:size-20!" />
        <div className="min-w-0">
          <h1 className="titular text-3xl sm:text-5xl">{nombre}</h1>
          <p className="mt-2 text-lg">{partido}</p>
          <p className="text-tinta-2">Postuló a: {postulacion}</p>
          {conteo && (
            <p className="mt-1 text-tinta-2">
              {conteo.puesto === 1 ? "Encabezó la lista más votada" : `Puesto ${conteo.puesto}`} con{" "}
              <strong className="text-tinta">{pct(conteo.porcentaje)}</strong> de los votos válidos, según la ONPE.
            </p>
          )}
          {exitPoll.map((e) => (
            <p key={e.fuente} className="mt-1 text-tinta-2">
              Boca de urna de {e.fuente}: puesto {e.puesto} con {pct(e.porcentaje)}.
            </p>
          ))}
        </div>
      </div>

      {(compareHref || seguimientoHref) && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {seguimientoHref && <Link prefetch={false} href={seguimientoHref} className="boton">Seguir sus promesas</Link>}
          {compareHref && <Link prefetch={false} href={compareHref} className="boton-2">Comparar con otra candidatura</Link>}
        </div>
      )}

      {planGobierno && (
        <section className="mt-12">
          <h2 className="titular mb-4 text-3xl">Lo que propuso</h2>
          <PlanGobierno plan={planGobierno} />
        </section>
      )}

      <section className="mt-12">
        <h2 className="titular text-3xl">Noticias de la campaña</h2>
        {noticias.length > 0 ? (
          <>
            <p className="mt-3 max-w-2xl text-tinta-2">
              {noticias.length >= LIMITE_FICHA ? `Las ${LIMITE_FICHA} más recientes hasta diciembre de 2026. ` : "Publicadas hasta diciembre de 2026. "}
              Un clasificador automático marca de qué etapa judicial habla cada nota: describe la
              noticia, no a la persona, y puede equivocarse.
            </p>
            <div role="group" aria-label="Filtrar por etapa judicial" className="mt-5 flex flex-wrap gap-2">
              <button type="button" className="ficha" aria-pressed={etapa === null} onClick={() => filtrar(null)}>
                {noticias.length >= LIMITE_FICHA ? "Recientes" : "Todas"} ({noticias.length})
              </button>
              {ETAPAS.filter((e) => gravedadCounts[e]).map((e) => (
                <button key={e} type="button" className="ficha" aria-pressed={etapa === e} title={GRAVEDAD[e].description} onClick={() => filtrar(e)}>
                  {GRAVEDAD[e].label} ({gravedadCounts[e]})
                </button>
              ))}
            </div>
            <label htmlFor="buscar-noticias" className="sr-only">Buscar en las noticias</label>
            <input
              id="buscar-noticias"
              type="search"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setVisibles(POR_PAGINA);
              }}
              placeholder="Buscar en las noticias"
              className="campo mt-4"
            />
            <p role="status" className="sr-only">{filtradas.length} noticias</p>
            {filtradas.length > 0 ? (
              <ul className="mt-2">
                {filtradas.slice(0, visibles).map((n) => (
                  <li key={n.id} className="border-t border-linea first:border-t-0">
                    <NoticiaItem titulo={n.titulo} descripcion={n.descripcion} url={n.url} fuente={n.fuente} gravedad={n.gravedad} fechaNoticia={n.fechaNoticia} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 text-lg">Ninguna noticia coincide. Prueba con otra palabra o quita el filtro.</p>
            )}
            {filtradas.length > visibles && (
              <button
                type="button"
                className="boton-2 mt-4 max-sm:w-full"
                onClick={() => {
                  openSmartlinkOnce();
                  setVisibles((v) => v + POR_PAGINA);
                }}
              >
                Ver más noticias ({filtradas.length - visibles})
              </button>
            )}
          </>
        ) : (
          <p className="mt-3 text-lg text-tinta-2">No encontramos noticias sobre esta candidatura.</p>
        )}
      </section>
    </div>
  );
}
