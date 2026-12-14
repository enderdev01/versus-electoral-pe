"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const MENOS_MOVIMIENTO = "(prefers-reduced-motion: reduce)";

export const SALIDA = "cubic-bezier(0.23, 1, 0.32, 1)";
export const MOVER = "cubic-bezier(0.65, 0, 0.35, 1)";

/** Un fotograma clave, con su momento en milisegundos desde el inicio de la vuelta. */
export type Cuadro = Keyframe & { t: number };

export interface Guion {
  dura: number;
  /** Momento que coincide con el HTML inicial: la primera vuelta arranca ahí, sin parpadeo. */
  comienzo: number;
  /** Momento que se muestra quieto a quien pide menos movimiento. */
  quieto: number;
  pistas: Array<[Element, Cuadro[]]>;
}

/** Antes de su primer cuadro y después del último, cada pieza se queda quieta; sin esto volvería a su estado de reposo. */
function sostener(cuadros: Cuadro[], dura: number): Cuadro[] {
  const alFinal = Object.assign({}, ...cuadros);
  const alInicio = Object.assign({}, ...cuadros.toReversed());
  delete alFinal.easing;
  delete alInicio.easing;
  // Ordenados: dos cuadros cruzados harían fallar animate() y con él la página, por un adorno.
  return [{ ...alInicio, t: 0 }, ...cuadros.toSorted((a, b) => a.t - b.t), { ...alFinal, t: dura }];
}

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

/**
 * Una demostración que se maneja sola mientras está a la vista. Todas las piezas
 * comparten una línea de tiempo (Web Animations), así los movimientos se
 * encadenan y se pausan juntos. `guion` mide las piezas en reposo y devuelve sus
 * pistas; debe ser estable entre renders. El dibujo es decorativo.
 */
export function Demostracion({
  guion,
  titulo,
  explicacion,
  children,
}: {
  guion: (escenario: HTMLElement, vuelta: number) => Guion;
  titulo?: ReactNode;
  /** Lo mismo que muestra el dibujo, para quien no lo ve. */
  explicacion: string;
  children: (vuelta: number) => ReactNode;
}) {
  const escenario = useRef<HTMLDivElement>(null);
  const animaciones = useRef<Animation[]>([]);
  const corriendo = useRef(false);
  const reducido = useMenosMovimiento();
  const [vuelta, setVuelta] = useState(0);
  const [aLaVista, setALaVista] = useState(false);
  const [pausada, setPausada] = useState<boolean | null>(null);

  const quieta = pausada ?? reducido;
  const corre = aLaVista && !quieta;

  useLayoutEffect(() => {
    const marco = escenario.current!;
    const montar = (momento?: number) => {
      for (const a of animaciones.current) a.cancel();
      const { dura, comienzo, quieto, pistas } = guion(marco, vuelta);
      const inicio = momento ?? (vuelta > 0 ? 0 : matchMedia(MENOS_MOVIMIENTO).matches ? quieto : comienzo);
      animaciones.current = pistas.map(([pieza, cuadros]) => {
        const a = pieza.animate(
          sostener(cuadros, dura).map(({ t, ...cuadro }) => ({ ...cuadro, offset: t / dura })),
          { duration: dura, fill: "both" }
        );
        a.currentTime = inicio;
        if (!corriendo.current) a.pause();
        return a;
      });
      animaciones.current[0].onfinish = () => setVuelta((v) => v + 1);
    };
    montar();

    // Las distancias cambian con el ancho: se vuelve a medir sin perder el momento.
    let ancho = marco.clientWidth;
    const vigia = new ResizeObserver(() => {
      if (marco.clientWidth === ancho) return;
      ancho = marco.clientWidth;
      montar(Number(animaciones.current[0].currentTime ?? 0));
    });
    vigia.observe(marco);
    return () => {
      vigia.disconnect();
      for (const a of animaciones.current) a.cancel();
    };
  }, [guion, vuelta]);

  useEffect(() => {
    corriendo.current = corre;
    for (const a of animaciones.current) {
      if (corre) a.play();
      else a.pause();
    }
  }, [corre]);

  useEffect(() => {
    const vigia = new IntersectionObserver(([e]) => setALaVista(e.isIntersecting), { threshold: 0.4 });
    vigia.observe(escenario.current!);
    return () => vigia.disconnect();
  }, []);

  const boton = (
    <button
      type="button"
      onClick={() => setPausada(!quieta)}
      aria-label={quieta ? "Reproducir la demostración" : "Pausar la demostración"}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full text-tinta-2 transition-colors duration-200 hover:bg-tinta/10 hover:text-tinta ${
        titulo ? "" : "absolute bottom-0 right-0"
      }`}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        <path d={quieta ? "M8 5.500v13l11-6.500-11-6.500Z" : "M7 5h3.500v14H7V5Zm6.500 0H17v14h-3.500V5Z"} />
      </svg>
    </button>
  );

  return (
    <div className="relative min-w-0">
      {titulo && (
        <div className="mb-2 flex items-center justify-between gap-4">
          {titulo}
          {boton}
        </div>
      )}
      <p className="sr-only">{explicacion}</p>
      <div ref={escenario} aria-hidden="true" className="relative select-none">
        {children(vuelta)}
      </div>
      {!titulo && boton}
    </div>
  );
}

/** Centro de una pieza medido desde la esquina del escenario. */
export function centro(escenario: Element, pieza: Element): { x: number; y: number; ancho: number } {
  const [e, p] = [escenario.getBoundingClientRect(), pieza.getBoundingClientRect()];
  return { x: p.left + p.width / 2 - e.left, y: p.top + p.height / 2 - e.top, ancho: p.width };
}

/** El puntero de las demostraciones. Su punta está en la esquina superior izquierda. */
export function Puntero() {
  return (
    <span data-pieza="puntero" className="pointer-events-none absolute left-0 top-0 z-20 opacity-0">
      <svg
        viewBox="0 0 24 24"
        className="-ml-1 -mt-1 size-8 drop-shadow-md"
        fill="var(--color-tinta)"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinejoin="round"
      >
        <path d="M4 3l6.500 17 2.600-7 7-2.600L4 3Z" />
      </svg>
    </span>
  );
}

/** Un lugar por el que pasa el puntero; `aprieta` lo encoge, como al hacer clic. */
export function en(t: number, x: number, y: number, extra: Keyframe = {}, aprieta = false): Cuadro {
  return { t, transform: `translate(${x}px, ${y}px) scale(${aprieta ? 0.78 : 1})`, opacity: 1, easing: MOVER, ...extra };
}
