"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { terminarViaje, useViaje, type Viaje } from "@/lib/viaje";
import { esqueletoDe } from "./Esqueletos";

/** Una página que llega antes entra directo: un esqueleto tan breve solo sería un parpadeo. */
const ESPERA_MS = 120;

/**
 * El esqueleto de la página a la que se va, desde que se toca el enlace.
 *
 * No es un loading.tsx porque los enlaces van con prefetch={false}: Next recién
 * mostraría el suyo con la respuesta ya recibida, y 300 ms como mínimo. Además,
 * un loading.tsx hace que los slugs inexistentes respondan 200 en vez de 404.
 */
export function CargaDeRuta() {
  const pathname = usePathname();
  const viaje = useViaje();
  const [mostrado, setMostrado] = useState<Viaje | null>(null);

  useEffect(terminarViaje, [pathname]);

  // Si Next cayó a una carga completa, el navegador puede devolver esta página tal como quedó.
  useEffect(() => {
    const alVolver = (event: PageTransitionEvent) => event.persisted && terminarViaje();
    addEventListener("pageshow", alVolver);
    return () => removeEventListener("pageshow", alVolver);
  }, []);

  useEffect(() => {
    if (!viaje) return;
    const espera = setTimeout(() => setMostrado(viaje), ESPERA_MS);
    return () => clearTimeout(espera);
  }, [viaje]);

  const esqueleto = viaje && viaje === mostrado ? esqueletoDe(viaje.hacia) : null;

  return (
    <>
      <p role="status" className="sr-only">{esqueleto ? "Cargando la página…" : ""}</p>
      {esqueleto && <div aria-hidden="true" className="carga-de-ruta">{esqueleto}</div>}
    </>
  );
}
