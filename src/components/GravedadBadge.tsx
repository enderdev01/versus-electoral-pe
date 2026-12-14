import { GRAVEDAD, type GravedadKey } from "@/lib/candidatos";

/** Etapa judicial de una noticia. No usarla como etiqueta de una persona. */
export function GravedadBadge({ gravedad }: { gravedad: string }) {
  const info = GRAVEDAD[gravedad as GravedadKey] || GRAVEDAD.LIMPIO;

  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: info.color }}>
      <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: info.color }} aria-hidden="true" />
      {info.label}
    </span>
  );
}
