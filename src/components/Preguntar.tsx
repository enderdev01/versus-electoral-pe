"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import type { PropuestaHallada } from "@/lib/buscar-propuestas";
import { TEMAS_PLAN } from "@/lib/temas-plan";
import { TextoPlegable } from "./TextoPlegable";

const EJEMPLOS = ["¿Qué proponen contra la extorsión?", "recojo de basura", "ciclovías", "apoyo a comerciantes", "mascotas"];

type Busqueda =
  | { estado: "buscando" }
  | { estado: "error" }
  | { estado: "lista"; fuentes: PropuestaHallada[] };

type ResumenIA = { estado: "pensando" } | { estado: "sin-resumen" } | { estado: "listo"; texto: string };

async function pedirJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const respuesta = await fetch(url, { signal });
  if (!respuesta.ok) {
    // Sin leer ni cancelar el cuerpo, la conexión queda abierta.
    await respuesta.body?.cancel();
    throw new Error(`HTTP ${respuesta.status}`);
  }
  return respuesta.json() as Promise<T>;
}

/** La URL manda: ?q=, ?distrito= y ?ganadores=1. Así cada respuesta se puede compartir. */
interface Lugar {
  slug: string;
  lugar: string;
  /** Tenemos el plan de la lista que ganó ahí. */
  conPlan: boolean;
}

export function Preguntar({ lugares }: { lugares: Lugar[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const distrito = params.get("distrito") ?? "";
  const ganadores = params.get("ganadores") === "1";

  function preguntar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    const nueva = new URLSearchParams({ q: String(datos.get("q") ?? "").trim() });
    if (datos.get("distrito")) nueva.set("distrito", String(datos.get("distrito")));
    if (datos.get("ganadores")) nueva.set("ganadores", "1");
    router.push(`/preguntar?${nueva}`);
  }

  const consulta = new URLSearchParams({ q });
  if (distrito) consulta.set("distrito", distrito);
  if (ganadores) consulta.set("ganadores", "1");

  return (
    <>
      {/* key: al navegar a otra pregunta, los campos toman los valores de la URL. */}
      <form key={`form:${params}`} onSubmit={preguntar} className="mt-7">
        <label htmlFor="pregunta" className="mb-2 block font-bold">¿Qué quieres saber?</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="pregunta"
            name="q"
            type="search"
            required
            minLength={3}
            maxLength={160}
            enterKeyHint="search"
            defaultValue={q}
            placeholder="Ejemplo: cámaras de seguridad"
            className="campo"
          />
          <button type="submit" className="boton shrink-0">Preguntar</button>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex items-center gap-3">
            <label htmlFor="pregunta-distrito" className="shrink-0 font-semibold">Dónde</label>
            <select id="pregunta-distrito" name="distrito" defaultValue={distrito} className="campo">
              <option value="">Toda Lima</option>
              {lugares.map((l) => (
                <option key={l.slug} value={l.slug}>{l.lugar}</option>
              ))}
            </select>
          </div>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" name="ganadores" value="1" defaultChecked={ganadores} className="size-5 accent-rojo" />
            Solo quienes ganaron
          </label>
        </div>
      </form>

      {q.length >= 3 ? (
        <Respuesta
          key={consulta.toString()}
          consulta={consulta.toString()}
          largo={q.length}
          ganadorDe={ganadores ? lugares.find((l) => l.slug === distrito) : undefined}
        />
      ) : (
        <div className="mt-8">
          <h2 className="font-bold">Prueba con</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {EJEMPLOS.map((e) => {
              const destino = new URLSearchParams({ q: e });
              if (distrito) destino.set("distrito", distrito);
              return (
                <li key={e}>
                  <Link prefetch={false} href={`/preguntar?${destino}`} className="ficha">{e}</Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}

function Respuesta({ consulta, largo, ganadorDe }: { consulta: string; largo: number; ganadorDe?: Lugar }) {
  const [busqueda, setBusqueda] = useState<Busqueda>({ estado: "buscando" });
  const [resumen, setResumen] = useState<ResumenIA>({ estado: "pensando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    pedirJson<{ fuentes: PropuestaHallada[] }>(`/api/preguntar?${consulta}`, control.signal)
      .then(async ({ fuentes }) => {
        setBusqueda({ estado: "lista", fuentes });
        trackEvent(ANALYTICS_EVENTS.questionAsked, { query_length: largo, result_count: fuentes.length });
        if (fuentes.length === 0) return;
        try {
          const { resumen: texto } = await pedirJson<{ resumen: string | null }>(
            `/api/preguntar/resumen?${consulta}`,
            control.signal
          );
          setResumen(texto ? { estado: "listo", texto } : { estado: "sin-resumen" });
        } catch {
          if (!control.signal.aborted) setResumen({ estado: "sin-resumen" });
        }
      })
      .catch(() => {
        if (!control.signal.aborted) setBusqueda({ estado: "error" });
      });
    return () => control.abort();
  }, [consulta, largo, intento]);

  if (busqueda.estado === "buscando") {
    return <p role="status" className="mt-10 text-lg text-tinta-2">Buscando en los planes…</p>;
  }
  if (busqueda.estado === "error") {
    return (
      <div role="alert" className="mt-10">
        <p className="text-lg font-semibold">No pudimos hacer la búsqueda. Revisa tu conexión.</p>
        <button
          type="button"
          className="boton-2 mt-4"
          onClick={() => {
            setBusqueda({ estado: "buscando" });
            setIntento((i) => i + 1);
          }}
        >
          Intentar otra vez
        </button>
      </div>
    );
  }
  const { fuentes } = busqueda;
  if (fuentes.length === 0) {
    return (
      <div role="status" className="mt-10 max-w-2xl text-lg">
        {ganadorDe && !ganadorDe.conPlan ? (
          <p>No tenemos el plan de la lista que ganó en {ganadorDe.lugar}. Quita “Solo quienes ganaron” para buscar en los demás.</p>
        ) : ganadorDe ? (
          <p>
            El plan ganador de {ganadorDe.lugar} no lo menciona con esas palabras. Mira{" "}
            <Link prefetch={false} href={`/distrito/${ganadorDe.slug}`} className="enlace">todas sus promesas</Link> o prueba con otro
            término.
          </p>
        ) : (
          <p>No encontramos propuestas con esas palabras. Prueba con otra más general, como “salud” o “parques”, o busca en toda Lima.</p>
        )}
      </div>
    );
  }

  return (
    <div className="mt-10">
      {resumen.estado !== "sin-resumen" && (
        <section aria-labelledby="resumen-ia" className="mb-10 rounded-xl bg-cedula p-5 sm:p-6">
          <h2 id="resumen-ia" className="text-xl font-bold">Resumen con IA</h2>
          <div aria-live="polite" className="mt-2 min-h-24 text-lg leading-relaxed">
            {resumen.estado === "pensando" ? (
              <p className="text-tinta-2">Leyendo {fuentes.length} propuestas…</p>
            ) : (
              <TextoConCitas texto={resumen.texto} />
            )}
          </div>
          <p className="mt-3 text-sm text-tinta-2">
            Puede equivocarse: los números llevan a cada propuesta original. Tu pregunta se envía a un servicio de IA, así que no pongas datos personales.
          </p>
        </section>
      )}

      <h2 className="titular text-2xl sm:text-3xl">
        {fuentes.length === 1 ? "1 propuesta encontrada" : `${fuentes.length} propuestas encontradas`}
      </h2>
      <ol className="mt-4">
        {fuentes.map((f, i) => (
          <li key={f.id} id={`fuente-${i + 1}`} className="flex scroll-mt-24 gap-4 border-t border-linea py-5">
            <span className="w-6 shrink-0 text-right font-bold tabular-nums text-tinta-2">{i + 1}</span>
            <div className="min-w-0">
              <TextoPlegable texto={f.objetivo} className="text-lg font-semibold leading-snug" />
              {f.meta && <p className="mt-1.5 text-tinta-2">Meta: {f.meta}</p>}
              <p className="mt-2">
                <Link prefetch={false} href={`/alcaldes/${f.slug}`} className="enlace">{f.candidato}</Link>
                <span className="text-tinta-2">, {f.partido}</span>
              </p>
              <p className="mt-1 text-sm text-tinta-2">
                {f.lugar}. {TEMAS_PLAN[f.dimension] ?? f.dimension}.{f.gano && <strong className="text-tinta"> Lista ganadora.</strong>}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Convierte cada [n] del resumen en un enlace a su propuesta. */
function TextoConCitas({ texto }: { texto: string }) {
  return (
    <p>
      {texto.split(/(\[\d+\])/).map((parte, i) => {
        const cita = parte.match(/^\[(\d+)\]$/)?.[1];
        return cita ? (
          <a
            key={i}
            href={`#fuente-${cita}`}
            aria-label={`Ver propuesta ${cita}`}
            className="mx-0.5 inline-flex min-w-7 justify-center rounded bg-hoja px-1.5 text-base font-bold text-rojo"
          >
            {cita}
          </a>
        ) : (
          parte
        );
      })}
    </p>
  );
}
