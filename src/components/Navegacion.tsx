"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface Seccion {
  href: string;
  label: string;
  corto: string;
  /** Raíces de ruta que encienden esta sección. */
  bajo: string[];
  icono: string;
}

const SECCIONES: Seccion[] = [
  {
    href: "/distrito",
    label: "Mi distrito",
    corto: "Distrito",
    bajo: ["/distrito"],
    icono: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Zm0-8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  },
  {
    href: "/noticias",
    label: "Noticias",
    corto: "Noticias",
    bajo: ["/noticias"],
    icono: "M4 5h13v14H6a2 2 0 0 1-2-2V5Zm13 5h3v7a2 2 0 0 1-2 2h-1M8 9h5M8 12.500h5M8 16h3",
  },
  {
    href: "/preguntar",
    label: "Preguntar",
    corto: "Preguntar",
    bajo: ["/preguntar"],
    icono: "M4 5h16v11h-8l-4 4v-4H4V5Zm6 4a2 2 0 1 1 2.500 1.900c-.4.100-.5.300-.5.600M12 13.500v.1",
  },
  {
    href: "/elecciones",
    label: "Elecciones",
    corto: "Elecciones",
    bajo: ["/elecciones", "/alcaldes", "/candidato", "/versus", "/a-ciegas"],
    icono: "M4 11h16v9H4v-9Zm3 0V4h10v7M10 6l4 3.500M14 6l-4 3.500M9 14h6",
  },
  {
    href: "/guias",
    label: "Guías",
    corto: "Guías",
    bajo: ["/guias"],
    icono: "M12 7c-2-1.500-5-2-8-2v13c3 0 6 .5 8 2 2-1.500 5-2 8-2V5c-3 0-6 .5-8 2Zm0 0v13",
  },
];

function esActiva(pathname: string, bajo: string[]): boolean {
  return bajo.some((base) => pathname === base || pathname.startsWith(`${base}/`));
}

/** La sección tocada se enciende en el acto, sin esperar a que su página llegue. */
function useSeccionActual() {
  const pathname = usePathname() ?? "/";
  const [viaje, setViaje] = useState<{ desde: string; hacia: string } | null>(null);
  return {
    actual: viaje?.desde === pathname ? viaje.hacia : pathname,
    irA: (hacia: string) => setViaje({ desde: pathname, hacia }),
  };
}

/** Enlaces de la cabecera, desde md. */
export function NavegacionCabecera() {
  const { actual, irA } = useSeccionActual();
  return (
    <nav aria-label="Secciones" className="hidden md:block">
      <ul className="flex items-center gap-1">
        {SECCIONES.map((s) => (
          <li key={s.href}>
            <Link
              prefetch={false}
              href={s.href}
              onNavigate={() => irA(s.href)}
              aria-current={esActiva(actual, s.bajo) ? "page" : undefined}
              className="flex min-h-11 items-center rounded-lg px-3 font-semibold text-tinta-2 transition-colors duration-200 hover:bg-papel hover:text-tinta aria-[current]:bg-cedula aria-[current]:text-tinta"
            >
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Los navegadores dejan el anillo de foco en un <select> después de elegir con
 * el dedo o el mouse. data-puntero dice con qué se actuó por última vez:
 * globals.css apaga ese anillo y el teclado conserva el suyo.
 */
function useUltimoPuntero() {
  useEffect(() => {
    const { dataset } = document.documentElement;
    const alTocar = () => void (dataset.puntero = "toque");
    const alPulsar = (e: PointerEvent) => void (dataset.puntero = e.pointerType === "mouse" ? "mouse" : "toque");
    const alTeclear = () => void delete dataset.puntero;
    // touchstart además de pointerdown: Safari no avisa con pointerdown al abrir un <select>.
    addEventListener("touchstart", alTocar, { capture: true, passive: true });
    addEventListener("pointerdown", alPulsar, { capture: true, passive: true });
    addEventListener("keydown", alTeclear, { capture: true });
    return () => {
      removeEventListener("touchstart", alTocar, { capture: true });
      removeEventListener("pointerdown", alPulsar, { capture: true });
      removeEventListener("keydown", alTeclear, { capture: true });
    };
  }, []);
}

/** Barra inferior del teléfono: las cinco secciones al alcance del pulgar. */
export function NavegacionMovil() {
  useUltimoPuntero();
  const { actual, irA } = useSeccionActual();
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-linea bg-hoja pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {SECCIONES.map((s) => (
          <li key={s.href} className="min-w-0">
            <Link
              prefetch={false}
              href={s.href}
              onNavigate={() => irA(s.href)}
              aria-current={esActiva(actual, s.bajo) ? "page" : undefined}
              className="flex h-16 select-none flex-col items-center justify-center gap-1 text-xs font-semibold text-tinta-2 transition-colors duration-200 active:bg-cedula active:duration-0 aria-[current]:text-rojo max-[350px]:text-[0.6875rem]"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={s.icono} />
              </svg>
              {s.corto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
