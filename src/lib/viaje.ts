"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

/** Un cambio de página en curso. */
export interface Viaje {
  /** Ruta que se deja. */
  desde: string;
  hacia: URL;
}

let enCurso: Viaje | null = null;
const avisos = new Set<() => void>();

function cambiar(viaje: Viaje | null): void {
  enCurso = viaje;
  for (const avisar of avisos) avisar();
}

/**
 * La llama instrumentation-client.ts cada vez que el router empieza a moverse.
 * Atrás y adelante no cuentan: al avisar, la dirección ya es la nueva.
 */
export function iniciarViaje(url: string): void {
  const hacia = new URL(url, location.href);
  const cambiaDePagina = hacia.origin === location.origin && hacia.pathname !== location.pathname;
  cambiar(cambiaDePagina ? { desde: location.pathname, hacia } : null);
}

export function terminarViaje(): void {
  cambiar(null);
}

function suscribir(avisar: () => void): () => void {
  avisos.add(avisar);
  return () => void avisos.delete(avisar);
}

/** El viaje en curso, o null. La ruta cambia en el mismo render que trae la página nueva: ahí termina. */
export function useViaje(): Viaje | null {
  const pathname = usePathname();
  const viaje = useSyncExternalStore(suscribir, () => enCurso, () => null);
  return viaje?.desde === pathname ? viaje : null;
}
