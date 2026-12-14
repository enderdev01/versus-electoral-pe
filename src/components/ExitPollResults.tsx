"use client";

import { useState, type CSSProperties } from "react";
import { CandidatoAvatar } from "@/components/CandidatoAvatar";
import { SmartlinkLink } from "@/components/SmartlinkLink";
import { colorPartido } from "@/lib/partido-colores";
import type { ExitPollRowView, ExitPollSourceId, ExitPollSourceView } from "@/lib/exit-poll";

interface ExitPollResultsProps {
  sources: ExitPollSourceView[];
  defaultSource: ExitPollSourceId;
  ambito: string;
}

export const pct = (n: number) => `${n.toLocaleString("es-PE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

const numero = (n: number) => n.toLocaleString("es-PE");

/** Noche electoral: se muestra sola cuando exit-poll.ts tiene filas cargadas. */
export function ExitPollResults({ sources, defaultSource, ambito }: ExitPollResultsProps) {
  const [activeId, setActiveId] = useState<ExitPollSourceId>(
    sources.some((s) => s.id === defaultSource) ? defaultSource : sources[0].id
  );
  const active = sources.find((s) => s.id === activeId) ?? sources[0];

  return (
    <section aria-labelledby="exit-poll-title" className="hoja p-4 sm:p-6">
      <h2 id="exit-poll-title" className="titular text-2xl sm:text-3xl">Boca de urna: alcaldía de {ambito}</h2>
      {sources.length > 1 && (
        <div role="group" aria-label="Encuestadora" className="mt-4 flex flex-wrap gap-2">
          {sources.map((s) => (
            <button key={s.id} type="button" className="ficha" aria-pressed={s.id === active.id} onClick={() => setActiveId(s.id)}>
              {s.nombre}
            </button>
          ))}
        </div>
      )}
      <ResultRows filas={active.filas} />
      <p className="mt-4 border-t border-linea pt-4 text-sm text-tinta-2">
        Fuente: {active.nombre}
        {active.medio ? ` para ${active.medio}` : ""}
        {active.corte ? `, ${active.corte.replace(/\.$/, "")}` : ""}. Es una estimación por muestreo, no el resultado oficial.
        {active.url && (
          <>
            {" "}
            <a href={active.url} target="_blank" rel="noopener noreferrer" className="enlace">Ver publicación original</a>
          </>
        )}
      </p>
    </section>
  );
}

/** Filas ordenadas con foto, partido, porcentaje y una barra relativa a quien va primero. */
export function ResultRows({ filas }: { filas: ExitPollRowView[] }) {
  const max = Math.max(...filas.map((f) => f.porcentaje), 1);
  return (
    <ol className="mt-4">
      {filas.map((fila, i) => {
        const content = (
          <>
            <span className="w-5 shrink-0 text-right font-bold tabular-nums text-tinta-2">{i + 1}</span>
            <CandidatoAvatar slug={fila.foto ?? ""} nombre={fila.nombre} size={48} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-bold leading-tight underline-offset-4 group-hover:underline">{fila.nombre}</span>
                <span className="shrink-0 text-lg font-extrabold tabular-nums">{pct(fila.porcentaje)}</span>
              </span>
              <span className="mt-0.5 flex items-baseline justify-between gap-3 text-sm text-tinta-2">
                <span className="min-w-0">{fila.partido ?? "Sin partido registrado"}</span>
                {fila.votos !== null && <span className="shrink-0 tabular-nums">{numero(fila.votos)} votos</span>}
              </span>
              <span className="mt-2 block h-2 overflow-hidden rounded-sm bg-cedula" aria-hidden="true">
                <span
                  className="block h-full origin-left scale-x-(--share)"
                  style={{ background: colorPartido(fila.partido), "--share": fila.porcentaje / max } as CSSProperties}
                />
              </span>
            </span>
          </>
        );
        const rowClass = "flex items-center gap-3 py-3";
        return (
          <li key={fila.nombre} className="border-t border-linea first:border-t-0">
            {fila.slug ? (
              <SmartlinkLink href={`/alcaldes/${fila.slug}`} prefetch={false} className={`group ${rowClass}`}>
                {content}
              </SmartlinkLink>
            ) : (
              <div className={rowClass}>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
