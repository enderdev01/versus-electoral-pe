"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import { detectarLugar, TODOS, type Hallazgo } from "@/lib/buscador";
import { TEMAS_PLAN } from "@/lib/temas-plan";
import { useBuscador, type Consulta } from "@/lib/usar-buscador";
import { ResumenIA } from "./ResumenIA";
import { Resaltado, TextoPlegable } from "./TextoPlegable";

const EJEMPLOS = ["contra la extorsión","recojo de basura", "ciclovías", "apoyo a comerciantes", "mascotas"];
const MINIMO = 3;

/** Pausa de escritura antes de preguntar al servidor; en el navegador no hace falta. */
const PAUSA_MS = 180;

interface Lugar {
  slug: string;
  lugar: string;
  /** Tenemos el plan de la lista que ganó ahí. */
  conPlan: boolean;
}

interface Campos {
  texto: string;
  /** null: se deduce de la pregunta ("limpieza en el rimac"). */
  distrito: string | null;
  ganadores: boolean;
}

function leerCampos(url: string): Campos {
  const params = new URLSearchParams(url);
  return { texto: params.get("q") ?? "", distrito: params.get("distrito"), ganadores: params.get("ganadores") === "1" };
}

/** ?q=, ?distrito= y ?ganadores=1: cada respuesta se puede compartir. */
function escribirUrl({ texto, distrito, ganadores }: Campos): string {
  const params = new URLSearchParams({ q: texto.trim() });
  if (distrito) params.set("distrito", distrito);
  if (ganadores) params.set("ganadores", "1");
  return params.toString();
}

function armarConsulta({ texto, distrito, ganadores }: Campos, lugares: Lugar[]): Consulta {
  const pregunta = texto.replace(/\s+/g, " ").trim();
  const elegido = distrito ?? detectarLugar(pregunta, lugares) ?? TODOS;
  const params = new URLSearchParams({ q: pregunta, distrito: elegido });
  if (ganadores) params.set("ganadores", "1");
  return {
    pregunta,
    filtro: { ambito: elegido === TODOS ? undefined : elegido, soloGanadores: ganadores },
    clave: params.toString(),
  };
}

type Resultado = { clave: string } & (Hallazgo | { error: true });

/**
 * La lista responde mientras se escribe; Preguntar (o Enter) guarda la pregunta
 * en la URL y pide el resumen, que es lo único que cuesta una llamada a la IA.
 */
export function Preguntar({
  lugares,
  urlIndice,
  conIA,
  children,
}: {
  lugares: Lugar[];
  urlIndice: string;
  conIA: boolean;
  /** Lo que se ve antes de escribir. */
  children?: ReactNode;
}) {
  const url = useSearchParams().toString();
  const [urlVista, setUrlVista] = useState(url);
  const [enviada, setEnviada] = useState(url);
  const [campos, setCampos] = useState<Campos>(() => leerCampos(url));
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [intento, setIntento] = useState(0);
  const { local, preparar, buscar } = useBuscador(urlIndice);

  // Atrás, adelante o un enlace: manda la URL. Si la escribimos nosotros, los campos ya están al día.
  if (url !== urlVista) {
    setUrlVista(url);
    if (url !== enviada) {
      setEnviada(url);
      setCampos(leerCampos(url));
    }
  }

  const consulta = armarConsulta(campos, lugares);
  const { clave, pregunta, filtro } = consulta;
  const activa = pregunta.length >= MINIMO;
  const esEnviada = activa && clave === armarConsulta(leerCampos(enviada), lugares).clave;
  const alDia = resultado?.clave === clave;
  const espera = local || esEnviada ? 0 : PAUSA_MS;

  useEffect(() => {
    if (!activa) return;
    let vigente = true;
    const reloj = window.setTimeout(() => {
      buscar(consulta)
        .then((hallazgo) => vigente && setResultado({ clave, ...hallazgo }))
        .catch(() => vigente && setResultado({ clave, error: true }));
    }, espera);
    return () => {
      vigente = false;
      window.clearTimeout(reloj);
    };
    // `clave` identifica a la consulta entera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activa, clave, espera, buscar, intento]);

  const halladas = alDia && resultado && "fuentes" in resultado ? resultado.fuentes.length : null;
  useEffect(() => {
    if (esEnviada && halladas !== null) {
      trackEvent(ANALYTICS_EVENTS.questionAsked, { query_length: pregunta.length, result_count: halladas });
    }
    // Una vez por pregunta enviada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esEnviada && clave, halladas !== null]);

  function enviar(nuevos: Campos) {
    const destino = escribirUrl(nuevos);
    setCampos(nuevos);
    setEnviada(destino);
    // Sin pasar por el servidor: la página es la misma y la lista ya está aquí.
    if (destino !== url) window.history.pushState(null, "", `/preguntar?${destino}`);
  }

  /** Un filtro responde en el acto; si la pregunta ya se envió, la URL lo sigue. */
  function filtrar(cambio: Partial<Campos>) {
    const nuevos = { ...campos, ...cambio };
    if (esEnviada) enviar(nuevos);
    else setCampos(nuevos);
  }

  function preguntar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // En el teléfono, cerrar el teclado deja ver la respuesta.
    if (matchMedia("(pointer: coarse)").matches) (document.activeElement as HTMLElement | null)?.blur();
    enviar(campos);
  }

  const lugar = lugares.find((l) => l.slug === filtro.ambito);

  return (
    <>
      <form onSubmit={preguntar} onFocusCapture={preparar} className="mt-7">
        <label htmlFor="pregunta" className="mb-2 block font-bold">¿Qué quieres saber?</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="pregunta"
            name="q"
            type="search"
            required
            minLength={MINIMO}
            maxLength={160}
            enterKeyHint="search"
            autoComplete="off"
            value={campos.texto}
            onChange={(event) => setCampos({ ...campos, texto: event.target.value })}
            placeholder="Ejemplo: limpieza en el Rímac"
            className="campo"
          />
          <button type="submit" className="boton shrink-0">Preguntar</button>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex items-center gap-3">
            <label htmlFor="pregunta-distrito" className="shrink-0 font-semibold">Dónde</label>
            <select
              id="pregunta-distrito"
              name="distrito"
              value={filtro.ambito ?? TODOS}
              onChange={(event) => filtrar({ distrito: event.target.value })}
              className="campo sm:w-72"
            >
              <option value={TODOS}>Toda Lima</option>
              {lugares.map((l) => (
                <option key={l.slug} value={l.slug}>{l.lugar}</option>
              ))}
            </select>
          </div>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input
              type="checkbox"
              name="ganadores"
              value="1"
              checked={campos.ganadores}
              onChange={(event) => filtrar({ ganadores: event.target.checked })}
              className="size-5 accent-rojo"
            />
            Solo quienes ganaron
          </label>
        </div>
      </form>

      {activa ? (
        <div aria-busy={!alDia} className="mt-10 transition-opacity delay-200 duration-200 aria-busy:opacity-60">
          {resultado === null ? (
            <Buscando />
          ) : "error" in resultado ? (
            <SinConexion
              alReintentar={() => {
                setResultado(null);
                setIntento((i) => i + 1);
              }}
            />
          ) : resultado.fuentes.length === 0 ? (
            <SinPropuestas ganadorDe={campos.ganadores ? lugar : undefined} />
          ) : (
            <>
              {conIA && esEnviada && alDia && (
                <ResumenIA key={`${clave} ${resultado.fuentes.map((f) => f.id)}`} pregunta={pregunta} fuentes={resultado.fuentes} />
              )}
              <Lista hallazgo={resultado} invitar={conIA && !esEnviada} />
            </>
          )}
        </div>
      ) : (
        <>
          <div className="mt-6 gap-4 md:flex md:items-baseline">
            <h2 className="shrink-0 font-semibold">Prueba con</h2>
            <ul className="flex flex-wrap gap-2 max-md:mt-3">
              {EJEMPLOS.map((e) => {
                const ejemplo = { ...campos, texto: e };
                return (
                  <li key={e}>
                    <Link
                      prefetch={false}
                      href={`/preguntar?${escribirUrl(ejemplo)}`}
                      onClick={(event: MouseEvent) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                        event.preventDefault();
                        enviar(ejemplo);
                      }}
                      className="ficha"
                    >
                      {e}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          {children}
        </>
      )}
    </>
  );
}

function Buscando() {
  return (
    <div role="status">
      <span className="sr-only">Buscando en los planes…</span>
      <span className="esqueleto block h-8 w-64 max-w-full" />
      {[0, 1, 2].map((i) => (
        <span key={i} className="mt-4 block border-t border-linea pt-5">
          <span className="esqueleto block h-5 w-full" />
          <span className="esqueleto mt-3 block h-5 w-2/3" />
          <span className="esqueleto mt-4 block h-4 w-2/5" />
        </span>
      ))}
    </div>
  );
}

function SinConexion({ alReintentar }: { alReintentar: () => void }) {
  return (
    <div role="alert">
      <p className="text-lg font-semibold">No pudimos hacer la búsqueda. Revisa tu conexión.</p>
      <button type="button" className="boton-2 mt-4" onClick={alReintentar}>Intentar otra vez</button>
    </div>
  );
}

function SinPropuestas({ ganadorDe }: { ganadorDe?: Lugar }) {
  return (
    <div role="status" className="max-w-2xl text-lg">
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

function Lista({ hallazgo: { fuentes, terminos }, invitar }: { hallazgo: Hallazgo; invitar: boolean }) {
  return (
    <>
      <h2 aria-live="polite" className="titular text-2xl sm:text-3xl">
        {fuentes.length === 1 ? "1 propuesta encontrada" : `${fuentes.length} propuestas encontradas`}
      </h2>
      {invitar && <p className="mt-2 text-tinta-2">Pulsa Preguntar y la IA te dice en qué coinciden y quién propone qué.</p>}
      <ol className="mt-4">
        {fuentes.map((f, i) => (
          <li key={f.id} id={`fuente-${i + 1}`} className="fuente flex scroll-mt-24 gap-4 border-t border-linea py-5">
            <span className="w-6 shrink-0 text-right font-bold tabular-nums text-tinta-2">{i + 1}</span>
            <div className="min-w-0 max-w-3xl">
              <TextoPlegable texto={f.objetivo} terminos={terminos} className="text-lg font-semibold leading-snug" />
              {f.meta && <p className="mt-1.5 text-tinta-2">Meta: <Resaltado texto={f.meta} terminos={terminos} /></p>}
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
    </>
  );
}
