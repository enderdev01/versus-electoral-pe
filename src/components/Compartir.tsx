"use client";

import { useState } from "react";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";

/** Abre el menú de compartir del teléfono; donde no existe, copia el enlace. */
export function Compartir({ texto, className = "boton-2" }: { texto: string; className?: string }) {
  const [aviso, setAviso] = useState("");

  async function compartir() {
    trackEvent(ANALYTICS_EVENTS.shareClicked);
    const url = window.location.href;
    if (navigator.share) {
      // Cerrar el menú sin elegir también rechaza la promesa: no es un error.
      await navigator.share({ text: texto, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(`${texto} ${url}`);
      setAviso("Enlace copiado");
    } catch {
      setAviso("No se pudo copiar. Copia la dirección del navegador.");
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button type="button" onClick={compartir} className={className}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6" />
        </svg>
        Compartir
      </button>
      <span role="status" className="text-sm font-semibold">{aviso}</span>
    </span>
  );
}
