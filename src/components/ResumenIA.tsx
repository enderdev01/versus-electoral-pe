"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { PropuestaHallada } from "@/lib/buscador";
import { leerResumen, VERSION_RESUMEN, type Idea } from "@/lib/resumen";
import { CandidatoAvatar } from "./CandidatoAvatar";

type Estado = "pensando" | "escribiendo" | "listo" | "cortado" | "nada";

const trasUnMomento = (ms: number) => ({ "--retraso": `${ms}ms` }) as CSSProperties;

/**
 * Lo que tienen en común las propuestas que el visitante tiene delante, y quién
 * propone qué. Se dibuja mientras llega. Úsalo con una key por consulta: cada
 * montaje es una llamada a la IA.
 */
export function ResumenIA({ pregunta, fuentes }: { pregunta: string; fuentes: PropuestaHallada[] }) {
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<Estado>("pensando");
  const url = `/api/preguntar/resumen?${new URLSearchParams({ q: pregunta, ids: fuentes.map((f) => f.id).join(","), v: VERSION_RESUMEN })}`;

  useEffect(() => {
    const control = new AbortController();
    let leido = "";
    async function leer() {
      const respuesta = await fetch(url, { signal: control.signal });
      if (respuesta.status !== 200 || !respuesta.body) {
        // Sin leer ni cancelar el cuerpo, la conexión queda abierta.
        await respuesta.body?.cancel();
        return setEstado("nada");
      }
      const lector = respuesta.body.getReader();
      const letras = new TextDecoder();
      for (let parte = await lector.read(); !parte.done; parte = await lector.read()) {
        leido += letras.decode(parte.value, { stream: true });
        setTexto(leido);
        setEstado("escribiendo");
      }
      setEstado("listo");
    }
    leer().catch(() => {
      if (!control.signal.aborted) setEstado(leido ? "cortado" : "nada");
    });
    return () => control.abort();
  }, [url]);

  const { respuesta, ideas } = leerResumen(texto);
  // El primer trozo puede llegar partido: sin una idea completa todavía no hay nada que mostrar.
  const pensando = ideas.length === 0 && (estado === "pensando" || estado === "escribiendo");
  if (ideas.length === 0 && !pensando) return null;
  return (
    <section aria-labelledby="resumen-ia" className="aparecer mb-12 rounded-xl bg-cedula p-5 sm:p-7">
      <h2 id="resumen-ia" className="font-bold">Resumen con IA</h2>
      <div aria-live="polite" aria-busy={pensando}>
        {pensando ? (
          <p className="titular mt-2 text-2xl sm:text-3xl">
            {fuentes.length === 1 ? "Leyendo la propuesta…" : `Leyendo ${fuentes.length} propuestas…`}
          </p>
        ) : (
          respuesta && <p className="entrar titular mt-2 max-w-3xl text-balance text-2xl sm:text-3xl">{respuesta}</p>
        )}
      </div>
      {pensando ? (
        <Leyendo fuentes={fuentes} />
      ) : (
        <ol className="mt-6">
          {ideas.map((idea, i) => (
            <IdeaEnComun key={i} idea={idea} fuentes={fuentes} antes={ideas.slice(0, i).reduce((n, { apoyos }) => n + apoyos.length, 0)} />
          ))}
        </ol>
      )}
      {estado === "cortado" && <p className="mb-4 font-semibold">La respuesta se cortó y el resumen quedó incompleto.</p>}
      <p className="border-t border-tinta/15 pt-4 text-sm text-tinta-2">
        Puede equivocarse: toca a cada persona para leer su propuesta original. Tu pregunta se envía a un servicio de IA, así que no pongas datos
        personales.
      </p>
    </section>
  );
}

/** Mientras la IA lee: las personas cuyas propuestas tiene delante, y el sitio de lo que va a llegar. */
function Leyendo({ fuentes }: { fuentes: PropuestaHallada[] }) {
  return (
    <div aria-hidden="true" className="mt-6 min-h-80 md:min-h-64">
      <div className="flex flex-wrap gap-2">
        {fuentes.map((f, i) => (
          <span key={f.id} className="leyendo" style={trasUnMomento(i * 110)}>
            <CandidatoAvatar slug={f.slug} nombre={f.candidato} size={44} className="bg-hoja" />
          </span>
        ))}
      </div>
      {[0, 1].map((i) => (
        <div key={i} className="mt-6 grid gap-x-8 gap-y-4 border-t border-tinta/15 pt-5 md:grid-cols-[13rem_1fr]">
          <span className="esqueleto h-6 w-40" />
          <span className="space-y-3">
            <span className="esqueleto block h-4 w-11/12" />
            <span className="esqueleto block h-4 w-3/5" />
          </span>
        </div>
      ))}
    </div>
  );
}

/** La foto de quien propone, con el número de su propuesta en la lista. */
export function PersonaCitada({ persona, numero, size }: { persona: PropuestaHallada; numero: number; size: number }) {
  return (
    <span className="relative mb-1.5 mr-1.5 block h-max shrink-0">
      <span data-foto className="block">
        <CandidatoAvatar slug={persona.slug} nombre={persona.candidato} size={size} className="bg-hoja" />
      </span>
      <span className="absolute -bottom-1.5 -right-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded bg-rojo px-1 text-sm font-bold tabular-nums text-white ring-2 ring-cedula">
        <span className="sr-only">Propuesta </span>
        {numero}
      </span>
    </span>
  );
}

/** Una idea y, al lado, quién la propone y cómo. Cada persona enlaza a su propuesta en la lista. */
function IdeaEnComun({ idea, fuentes, antes }: { idea: Idea; fuentes: PropuestaHallada[]; antes: number }) {
  return (
    <li className="grid gap-x-8 gap-y-3 border-t border-tinta/15 py-5 md:grid-cols-[13rem_1fr]">
      <h3 className="aparecer titular text-xl sm:text-2xl md:pt-1">{idea.titulo}</h3>
      <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {idea.apoyos.map(({ fuente, detalle }, i) => {
          const f = fuentes[fuente - 1];
          return (
            <li key={i} className="entrar" style={trasUnMomento(Math.min((antes + i) * 45, 270))}>
              <a
                href={`#fuente-${fuente}`}
                className="-mx-2 flex gap-3 rounded-lg p-2 transition-[background-color,scale] duration-200 hover:bg-hoja active:scale-[0.98]"
              >
                <PersonaCitada persona={f} numero={fuente} size={56} />
                <span className="min-w-0">
                  <span className="block text-pretty font-semibold leading-snug">{detalle}</span>
                  <span className="mt-1 block text-sm leading-snug text-tinta-2">
                    {f.candidato}, {f.gano ? <strong className="text-tinta">ganó en {f.lugar}</strong> : f.lugar}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </li>
  );
}
