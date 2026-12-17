"use client";

import { useSyncExternalStore } from "react";

const CLAVE = "mi-distrito";
const CAMBIO = "mi-distrito:cambio";

/** Lo último que se guardó en esta página, por si el navegador bloquea el almacenamiento. */
let enMemoria: string | null = null;

function leer(): string | null {
  try {
    return localStorage.getItem(CLAVE) ?? enMemoria;
  } catch {
    return enMemoria;
  }
}

function suscribir(avisar: () => void): () => void {
  window.addEventListener(CAMBIO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(CAMBIO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** Distrito que eligió el visitante; vive solo en su navegador. null en el servidor y la primera vez. */
export function useMiDistrito(): string | null {
  return useSyncExternalStore(suscribir, leer, () => null);
}

export function guardarMiDistrito(slug: string): void {
  enMemoria = slug;
  try {
    localStorage.setItem(CLAVE, slug);
  } catch {
    // Sin almacenamiento dura lo que dure la página.
  }
  window.dispatchEvent(new Event(CAMBIO));
}

/** Parámetro de la URL leído en el navegador, para que las páginas sigan siendo estáticas. */
export function useParametro(nombre: string): string | null {
  return useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get(nombre),
    () => null
  );
}
