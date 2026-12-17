import { notFound } from "next/navigation";
import { autoridadDe, autoridades } from "@/lib/autoridades";
import { imagenSocial, TAMANO_SOCIAL } from "@/lib/imagen-social";

export const alt = "Promesas de la lista que ganó la alcaldía, con una casilla para cada una";
export const size = TAMANO_SOCIAL;
export const contentType = "image/png";

/** Se dibujan en el build: si no, cada enlace compartido las volvería a dibujar. */
export function generateStaticParams() {
  return [...autoridades().keys()].map((distrito) => ({ distrito }));
}

export default async function Image({ params }: { params: Promise<{ distrito: string }> }) {
  const a = autoridadDe((await params).distrito);
  if (!a) notFound();
  const promesas = a.plan?.propuestas ?? [];
  return imagenSocial({
    titulo: a.lugar,
    bajada: promesas.length > 0 ? `${promesas.length} promesas. ¿Cuántas se cumplirán?` : "Así quedó la elección municipal.",
    filas:
      promesas.length > 0
        ? promesas.slice(0, 3).map((p) => p.objetivo)
        : a.resultados.filas.slice(0, 3).map((f) => `${f.nombre}: ${f.porcentaje.toFixed(1)}%`),
  });
}
