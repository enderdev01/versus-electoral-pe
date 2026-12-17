"use client";

import { useState } from "react";
import { TEMAS_PLAN } from "@/lib/temas-plan";
import { Casilla } from "./Casilla";

/** Cuántas se ven al entrar: un plan tiene entre 4 y 37. */
const AL_INICIO = 6;

export interface PromesaView {
  id: number;
  dimension: string;
  objetivo: string;
  problema: string;
  meta: string | null;
  indicador: string | null;
  /** Texto del estado: "Aún no empieza", "En marcha", "Cumplida"… */
  estado: string;
  cumplida: boolean;
  avance: { nota: string; fuente: string; fecha: string } | null;
}

/** El plan ganador como una cédula: una fila por promesa y una casilla que se marca al cumplirse. */
export function Promesas({ promesas }: { promesas: PromesaView[] }) {
  const [tema, setTema] = useState<string | null>(null);
  const temas = Object.keys(TEMAS_PLAN).filter((t) => promesas.some((p) => p.dimension === t));
  const [todas, setTodas] = useState(false);
  const visibles = tema ? promesas.filter((p) => p.dimension === tema) : promesas;
  // Las demás quedan en el HTML, ocultas, para que los buscadores lean el plan entero.
  const plegar = !tema && !todas && promesas.length > AL_INICIO + 2;

  return (
    <>
      <div role="group" aria-label="Filtrar por tema" className="flex flex-wrap gap-2">
        <button type="button" className="ficha" aria-pressed={tema === null} onClick={() => setTema(null)}>
          Todas ({promesas.length})
        </button>
        {temas.map((t) => (
          <button key={t} type="button" className="ficha" aria-pressed={tema === t} onClick={() => setTema(t)}>
            {TEMAS_PLAN[t]} ({promesas.filter((p) => p.dimension === t).length})
          </button>
        ))}
      </div>

      <ul className="mt-5 overflow-hidden rounded-xl border-2 border-tinta bg-hoja">
        {visibles.map((p, i) => (
          <li key={p.id} hidden={plegar && i >= AL_INICIO} className="border-t border-tinta first:border-t-0">
            <details className="group">
              <summary className="flex min-h-20 items-center justify-between gap-4 px-4 py-4 transition-colors duration-150 hover:bg-papel sm:px-5">
                <span className="min-w-0">
                  <span className="line-clamp-6 font-semibold leading-snug group-open:line-clamp-none sm:text-lg">{p.objetivo}</span>
                  {p.meta && <span className="mt-1.5 line-clamp-4 text-tinta-2 group-open:line-clamp-none">Meta: {p.meta}</span>}
                  <span className="mt-2 inline-block text-sm font-semibold underline decoration-linea decoration-2 underline-offset-4">
                    <span className="group-open:hidden">Ver detalle</span>
                    <span className="hidden group-open:inline">Ocultar detalle</span>
                  </span>
                </span>
                <span className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center text-sm leading-tight text-tinta-2 sm:w-20">
                  <Casilla marcada={p.cumplida} className="size-11" />
                  {p.estado}
                </span>
              </summary>
              <dl className="grid gap-4 border-t border-linea bg-papel px-4 py-4 sm:grid-cols-2 sm:px-5">
                <div>
                  <dt className="font-bold">Problema que quiere resolver</dt>
                  <dd className="mt-1">{p.problema}</dd>
                </div>
                {p.indicador && (
                  <div>
                    <dt className="font-bold">Cómo se puede medir</dt>
                    <dd className="mt-1">{p.indicador}</dd>
                  </div>
                )}
                {p.avance && (
                  <div className="sm:col-span-2">
                    <dt className="font-bold">Qué se sabe hasta {p.avance.fecha}</dt>
                    <dd className="mt-1">
                      {p.avance.nota}{" "}
                      <a href={p.avance.fuente} target="_blank" rel="noopener noreferrer" className="enlace">Ver la fuente</a>
                    </dd>
                  </div>
                )}
              </dl>
            </details>
          </li>
        ))}
      </ul>
      {plegar && (
        <button type="button" className="boton mt-5 max-sm:w-full" onClick={() => setTodas(true)}>
          Ver las {promesas.length} promesas
        </button>
      )}
    </>
  );
}
