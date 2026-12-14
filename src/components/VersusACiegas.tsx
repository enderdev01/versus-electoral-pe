"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { OpcionCiega, Ronda } from "@/lib/a-ciegas";
import { masMarcado } from "@/lib/a-ciegas-resultado";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import { useMiDistrito, useParametro } from "@/lib/mi-distrito";
import { TEMAS_PLAN } from "@/lib/temas-plan";
import { CandidatoAvatar } from "./CandidatoAvatar";
import { Casilla } from "./Casilla";
import { Compartir } from "./Compartir";

/** Tiempo para ver el aspa trazada, que tarda 320 ms, antes de pasar a la ronda siguiente. */
const PAUSA_MS = 480;

async function pedirRondas(distrito: string): Promise<Ronda[]> {
  const respuesta = await fetch(`/api/a-ciegas?distrito=${distrito}`);
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  return ((await respuesta.json()) as { rondas: Ronda[] }).rondas;
}

type Partida =
  | { fase: "inicio" }
  | { fase: "cargando" }
  | { fase: "error"; mensaje: string }
  | { fase: "jugando"; rondas: Ronda[]; elegidas: number[] }
  | { fase: "final"; rondas: Ronda[]; elegidas: number[] };

export function VersusACiegas({ lugares, children }: { lugares: Array<{ slug: string; lugar: string }>; children?: ReactNode }) {
  const enlazado = useParametro("distrito");
  const guardado = useMiDistrito();
  const [elegido, setElegido] = useState<string | null>(null);
  const [partida, setPartida] = useState<Partida>({ fase: "inicio" });

  const lugar =
    [elegido, enlazado, guardado].map((s) => lugares.find((l) => l.slug === s)).find(Boolean) ?? lugares[0];

  // Las cartas se reparten mientras se lee la página: Empezar no espera a la red.
  const reparto = useRef<{ slug: string; rondas: Promise<Ronda[]> } | null>(null);
  const repartir = useCallback((slug: string) => {
    if (reparto.current?.slug !== slug) {
      const nuevo = { slug, rondas: pedirRondas(slug) };
      reparto.current = nuevo;
      // Si falló, el siguiente intento vuelve a pedirlas.
      nuevo.rondas.catch(() => {
        if (reparto.current === nuevo) reparto.current = null;
      });
    }
    return reparto.current!.rondas;
  }, []);

  const enInicio = partida.fase === "inicio";
  useEffect(() => {
    if (enInicio) void repartir(lugar.slug).catch(() => {});
  }, [enInicio, lugar.slug, repartir]);

  const empezar = useCallback(async () => {
    setPartida({ fase: "cargando" });
    try {
      const rondas = await repartir(lugar.slug);
      reparto.current = null;
      setPartida(
        rondas.length > 0
          ? { fase: "jugando", rondas, elegidas: [] }
          : { fase: "error", mensaje: `${lugar.lugar} no tiene suficientes propuestas para jugar. Prueba con otro distrito.` }
      );
    } catch {
      setPartida({ fase: "error", mensaje: "No pudimos repartir las propuestas. Revisa tu conexión." });
    }
  }, [lugar, repartir]);

  function elegir(indice: number) {
    setPartida((p) => {
      if (p.fase !== "jugando") return p;
      const elegidas = [...p.elegidas, indice];
      return { ...p, elegidas, fase: elegidas.length === p.rondas.length ? "final" : "jugando" };
    });
  }

  if (partida.fase === "jugando") {
    const numero = partida.elegidas.length;
    return <Mesa key={numero} ronda={partida.rondas[numero]} numero={numero + 1} total={partida.rondas.length} alElegir={elegir} />;
  }

  if (partida.fase === "final") {
    return <Resultado rondas={partida.rondas} elegidas={partida.elegidas} lugar={lugar.lugar} otraVez={() => setPartida({ fase: "inicio" })} />;
  }

  return (
    <div className="contenedor grid gap-12 py-10 sm:py-14 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-14">
      <div className="min-w-0">
        <h1 className="titular text-5xl sm:text-6xl">Versus a ciegas</h1>
        <p className="mt-4 max-w-2xl text-lg text-tinta-2">
          Verás dos propuestas reales sobre el mismo tema, sin nombre ni partido. Marca la que prefieres. Después de cinco rondas te
          decimos de quién era cada una.
        </p>
        <form
          className="mt-7 max-w-lg"
          onSubmit={(event) => {
            event.preventDefault();
            void empezar();
          }}
        >
          <label htmlFor="ciegas-distrito" className="mb-2 block font-bold">Candidatos de</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select id="ciegas-distrito" className="campo" value={lugar.slug} onChange={(event) => setElegido(event.target.value)}>
              {lugares.map((l) => (
                <option key={l.slug} value={l.slug}>{l.lugar}</option>
              ))}
            </select>
            <button type="submit" disabled={partida.fase === "cargando"} className="boton shrink-0">
              {partida.fase === "cargando" ? "Repartiendo…" : "Empezar"}
            </button>
          </div>
        </form>
        {partida.fase === "error" && <p role="alert" className="mt-5 font-semibold text-rojo-2">{partida.mensaje}</p>}
        <p className="mt-8 max-w-2xl text-tinta-2">No es una encuesta: no guardamos ni publicamos lo que eliges.</p>
      </div>
      {children}
    </div>
  );
}

function Mesa({ ronda, numero, total, alElegir }: { ronda: Ronda; numero: number; total: number; alElegir: (indice: number) => void }) {
  const [marcada, setMarcada] = useState<number | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  // La ronda nueva reemplaza a la anterior: el foco y la vista van a su título.
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (marcada === null) return;
    const espera = window.setTimeout(() => alElegir(marcada), PAUSA_MS);
    return () => window.clearTimeout(espera);
    // alElegir cambia en cada render del padre; la marca es lo único que arranca la pausa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marcada]);

  return (
    <div className="contenedor max-w-5xl py-8 sm:py-12">
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <Casilla key={i} marcada={i < numero - 1} className="size-6" />
        ))}
      </div>
      <h1 ref={titulo} tabIndex={-1} className="titular mt-4 text-3xl outline-none sm:text-4xl">
        Ronda {numero} de {total}: {(TEMAS_PLAN[ronda.dimension] ?? ronda.dimension).toLowerCase()}
      </h1>
      <p className="mt-2 text-lg text-tinta-2">Marca la propuesta que prefieres.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {ronda.opciones.map((o, i) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={marcada === i}
            disabled={marcada !== null}
            onClick={() => setMarcada(i)}
            style={{ "--retraso": `${i * 50}ms` } as CSSProperties}
            className="entrar flex items-start justify-between gap-4 rounded-xl border-2 border-tinta bg-hoja p-5 text-left transition-[background-color,opacity,scale] duration-200 hover:bg-cedula active:scale-[0.985] disabled:cursor-default aria-pressed:bg-cedula disabled:[&:not([aria-pressed=true])]:opacity-50 sm:min-h-64 sm:p-6"
          >
            <span className="min-w-0">
              <span className="block text-xl font-semibold leading-snug">{o.objetivo}</span>
              {o.meta && <span className="mt-3 block text-tinta-2">Meta: {o.meta}</span>}
            </span>
            <Casilla marcada={marcada === i} trazar className="size-12" />
          </button>
        ))}
      </div>
    </div>
  );
}

function Resultado({ rondas, elegidas, lugar, otraVez }: { rondas: Ronda[]; elegidas: number[]; lugar: string; otraVez: () => void }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    trackEvent(ANALYTICS_EVENTS.blindVersusCompleted);
  }, []);

  const favorito = masMarcado(rondas, elegidas);

  return (
    <div className="contenedor max-w-4xl py-8 sm:py-12">
      <h1 ref={titulo} tabIndex={-1} className="titular text-4xl outline-none sm:text-5xl">
        {favorito
          ? `${favorito.veces} de las ${rondas.length} que marcaste son de ${favorito.candidato.nombre}`
          : "Repartiste tus marcas sin una persona favorita"}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-tinta-2">
        Esto no dice por quién votar: muestra qué ideas te convencen cuando no ves el nombre.
      </p>
      <ol className="mt-6 border-b border-linea">
        {rondas.map((ronda, i) => (
          <li key={i} className="border-t border-linea py-5">
            <h2 className="font-bold">{TEMAS_PLAN[ronda.dimension] ?? ronda.dimension}</h2>
            <div className="mt-3 grid gap-5 sm:grid-cols-2">
              {/* La elegida va primero. */}
              <Revelada opcion={ronda.opciones[elegidas[i]]} orden={i} elegida />
              <Revelada opcion={ronda.opciones[1 - elegidas[i]]} orden={i} />
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button type="button" onClick={otraVez} className="boton">Jugar otra vez</button>
        <Compartir texto={`Elegí propuestas para ${lugar} sin saber de quién eran. Haz la prueba:`} />
      </div>
    </div>
  );
}

/** Los nombres se descubren de arriba abajo, cada vez más seguido; primero el de la propuesta elegida. */
const REVELAR_MS = [250, 430, 570, 680, 770];

function Revelada({ opcion, orden, elegida = false }: { opcion: OpcionCiega; orden: number; elegida?: boolean }) {
  return (
    <div className="flex gap-3">
      <Casilla marcada={elegida} className="size-8" />
      <div className="min-w-0">
        <p className={elegida ? "font-semibold leading-snug" : "leading-snug text-tinta-2"}>
          <span className="sr-only">{elegida ? "Elegiste: " : "No elegiste: "}</span>
          {opcion.objetivo}
        </p>
        <Link
          prefetch={false}
          href={`/alcaldes/${opcion.candidato.slug}`}
          style={{ "--retraso": `${REVELAR_MS[orden] + (elegida ? 0 : 60)}ms` } as CSSProperties}
          className="entrar group mt-3 flex min-h-11 items-center gap-3"
        >
          <CandidatoAvatar slug={opcion.candidato.slug} nombre={opcion.candidato.nombre} size={44} />
          <span className="min-w-0">
            <span className="block font-bold leading-tight underline-offset-4 group-hover:underline">{opcion.candidato.nombre}</span>
            <span className="block text-sm text-tinta-2">{opcion.candidato.partido}</span>
          </span>
        </Link>
      </div>
    </div>
  );
}
