"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const MENOS_MOVIMIENTO = "(prefers-reduced-motion: reduce)";

function useMenosMovimiento(): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const consulta = matchMedia(MENOS_MOVIMIENTO);
      consulta.addEventListener("change", avisar);
      return () => consulta.removeEventListener("change", avisar);
    },
    () => matchMedia(MENOS_MOVIMIENTO).matches,
    () => false
  );
}

export interface Escena {
  ms: number;
  /** Paso de la explicación que ilustra, desde 0. */
  paso: number;
}

/**
 * Una demostración que se maneja sola: recorre sus escenas en bucle mientras
 * está a la vista. Con movimiento reducido espera quieta en la última.
 * El dibujo es decorativo; los pasos escritos debajo explican lo mismo.
 */
export function Demostracion({
  escenas,
  pasos,
  titulo,
  children,
}: {
  escenas: Escena[];
  pasos: string[];
  titulo?: ReactNode;
  children: (escena: number, vuelta: number) => ReactNode;
}) {
  const marco = useRef<HTMLDivElement>(null);
  const reducido = useMenosMovimiento();
  const [avance, setAvance] = useState(0);
  const [aLaVista, setALaVista] = useState(false);
  const [pausada, setPausada] = useState<boolean | null>(null);

  const quieta = pausada ?? reducido;
  const corre = aLaVista && !quieta;
  const escena = pausada === null && reducido ? escenas.length - 1 : avance % escenas.length;
  const { ms, paso } = escenas[escena];

  useEffect(() => {
    const vigia = new IntersectionObserver(([e]) => setALaVista(e.isIntersecting), { threshold: 0.4 });
    vigia.observe(marco.current!);
    return () => vigia.disconnect();
  }, []);

  useEffect(() => {
    if (!corre) return;
    const reloj = window.setTimeout(() => setAvance((a) => a + 1), ms);
    return () => window.clearTimeout(reloj);
  }, [corre, avance, ms]);

  const dibujo = (
    <div aria-hidden="true" className="select-none">
      {children(escena, Math.floor(avance / escenas.length))}
    </div>
  );

  return (
    <div ref={marco} className="min-w-0">
      {!titulo && dibujo}
      {/* Con título, los pasos van en su misma fila y encima del dibujo: así cabe todo en la primera pantalla. */}
      <div className={titulo ? "mb-3 grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 md:grid-cols-[auto_1fr_auto]" : "mt-4 flex items-start gap-3"}>
        {titulo}
        <ol
          className={`grid min-w-0 flex-1 gap-3 ${titulo ? "max-md:order-last max-md:col-span-2" : ""}`}
          style={{ gridTemplateColumns: `repeat(${pasos.length}, minmax(0, 1fr))` }}
        >
          {pasos.map((texto, i) => {
            // La barra dura lo que duran todas las escenas de su paso.
            const total = escenas.filter((e) => e.paso === i).reduce((suma, e) => suma + e.ms, 0);
            return (
              <li
                key={texto}
                className={`text-sm leading-snug transition-colors duration-200 ${titulo ? "" : "sm:text-base"} ${i === paso ? "font-semibold text-tinta" : "text-tinta-2"}`}
              >
                <span className="mb-2 block h-1 overflow-hidden rounded-full bg-tinta/15">
                  <span
                    className={`block size-full origin-left rounded-full bg-rojo ${i !== paso ? "opacity-0" : reducido ? "" : "barra-corre"}`}
                    style={{ animationDuration: `${total}ms`, animationPlayState: corre ? "running" : "paused" }}
                  />
                </span>
                {texto}
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={() => setPausada(!quieta)}
          aria-label={quieta ? "Reproducir la demostración" : "Pausar la demostración"}
          className={`${titulo ? "" : "-mt-2"} inline-flex size-11 shrink-0 items-center justify-center rounded-full text-tinta-2 transition-colors duration-200 hover:bg-tinta/10 hover:text-tinta`}
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            <path d={quieta ? "M8 5.500v13l11-6.500-11-6.500Z" : "M7 5h3.500v14H7V5Zm6.500 0H17v14h-3.500V5Z"} />
          </svg>
        </button>
      </div>
      {titulo && dibujo}
    </div>
  );
}
