"use client";

import Link from "next/link";
import { useEffect } from "react";
import { guardarMiDistrito, useMiDistrito } from "@/lib/mi-distrito";

/** Atajo al distrito que el visitante ya eligió. La primera vez no muestra nada. */
export function MiDistritoGuardado({ opciones }: { opciones: Array<{ slug: string; lugar: string }> }) {
  const guardado = useMiDistrito();
  const mio = opciones.find((o) => o.slug === guardado);
  if (!mio) return null;
  return (
    <Link prefetch={false} href={`/distrito/${mio.slug}`} className="boton mt-6 max-sm:w-full">
      Ir a {mio.lugar}
    </Link>
  );
}

/** Recuerda la página de distrito visitada para ofrecerla la próxima vez. */
export function RecordarDistrito({ slug }: { slug: string }) {
  useEffect(() => guardarMiDistrito(slug), [slug]);
  return null;
}
