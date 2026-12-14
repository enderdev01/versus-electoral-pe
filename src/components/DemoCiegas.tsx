"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Ronda } from "@/lib/a-ciegas";
import { CandidatoAvatar } from "./CandidatoAvatar";
import { Casilla } from "./Casilla";
import { Demostracion, type Escena } from "./Demostracion";

const LEER = 0, MOVER = 1, MARCAR = 2, REVELAR = 3;
const ESCENAS: Escena[] = [
  { ms: 1900, paso: 0 },
  { ms: 480, paso: 1 },
  { ms: 820, paso: 1 },
  { ms: 2600, paso: 2 },
];
const PASOS = ["Lees dos propuestas sin nombre", "Marcas la que prefieres", "Ves de quién era cada una"];

/** El juego en miniatura, con una ronda real. Cada vuelta marca a uno distinto, para no favorecer a nadie. */
export function DemoCiegas({ duelo }: { duelo: Ronda }) {
  return (
    <Demostracion escenas={ESCENAS} pasos={PASOS}>
      {(escena, vuelta) => <Mesa duelo={duelo} escena={escena} elegida={vuelta % 2} />}
    </Demostracion>
  );
}

function Mesa({ duelo, escena, elegida }: { duelo: Ronda; escena: number; elegida: number }) {
  const mesa = useRef<HTMLDivElement>(null);
  const puntero = useRef<HTMLSpanElement>(null);
  const marcada = escena >= MARCAR;
  const revelada = escena === REVELAR;

  // El puntero va a la casilla real: en el teléfono las tarjetas están una bajo la otra.
  useLayoutEffect(() => {
    const marco = mesa.current!.getBoundingClientRect();
    const casilla = mesa.current!.querySelectorAll("[data-casilla]")[elegida].getBoundingClientRect();
    const enCasilla = escena === MOVER || escena === MARCAR;
    const x = enCasilla ? casilla.left + casilla.width / 2 - marco.left : marco.width / 2;
    const y = enCasilla ? casilla.top + casilla.height / 2 - marco.top : marco.height - 24;
    puntero.current!.style.transform = `translate(${x}px, ${y}px)`;
  }, [escena, elegida]);

  return (
    <div ref={mesa} className="relative grid grid-cols-1 gap-3 sm:grid-cols-2">
      {duelo.opciones.map((o, i) => {
        const esta = i === elegida;
        return (
          <div
            key={o.id}
            style={{ "--lado": i === 0 ? 1 : -1 } as CSSProperties}
            className={`flex flex-col justify-between gap-5 rounded-xl border-2 bg-hoja p-4 transition-[border-color,opacity,scale] duration-300 ease-salida sm:p-5 ${
              marcada && esta ? "border-tinta" : "border-transparent"
            } ${escena === MARCAR ? (esta ? "scale-[1.02]" : "scale-[0.97] opacity-55") : ""} ${escena === LEER ? "barajar" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="line-clamp-5 font-semibold leading-snug sm:line-clamp-6 sm:text-lg">{o.objetivo}</p>
              <span data-casilla className="shrink-0">
                <Casilla key={String(marcada && esta)} marcada={marcada && esta} trazar className="size-10" />
              </span>
            </div>
            {/* Dos caras de una misma ficha: gira y deja ver de quién era. Primero la elegida. */}
            <div className="grid grid-cols-1 items-center [perspective:500px] *:col-start-1 *:row-start-1">
              <span
                className={`flex items-center gap-3 text-tinta-2 transition-[opacity,transform] duration-200 ${
                  revelada ? `[transform:rotateX(-90deg)] opacity-0 ${esta ? "" : "delay-200"}` : "delay-100"
                }`}
              >
                <span className="flex size-11 items-center justify-center rounded-lg bg-cedula text-xl font-extrabold">?</span>
                Candidato oculto
              </span>
              <span
                className={`flex min-w-0 items-center gap-3 transition-[opacity,transform] ease-salida ${
                  revelada ? `duration-500 ${esta ? "delay-100" : "delay-300"}` : "[transform:rotateX(90deg)] opacity-0 duration-150"
                }`}
              >
                <CandidatoAvatar slug={o.candidato.slug} nombre={o.candidato.nombre} size={44} />
                <span className="min-w-0">
                  <span className="line-clamp-2 font-bold leading-tight">{o.candidato.nombre}</span>
                  <span className="line-clamp-1 text-sm text-tinta-2">{o.candidato.partido}</span>
                </span>
              </span>
            </div>
          </div>
        );
      })}
      <span
        ref={puntero}
        className={`pointer-events-none absolute left-0 top-0 transition-[transform,opacity] duration-[460ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
          escena === LEER || revelada ? "opacity-0" : ""
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className={`-ml-1 -mt-1 size-8 drop-shadow-md transition-[scale] duration-150 ${escena === MARCAR ? "puntero-pulsa" : ""}`}
          fill="var(--color-tinta)"
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        >
          <path d="M4 3l6.500 17 2.600-7 7-2.600L4 3Z" />
        </svg>
      </span>
    </div>
  );
}
