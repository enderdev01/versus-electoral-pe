import { fechaArchivo } from "@/lib/fecha";
import { GravedadBadge } from "./GravedadBadge";

interface NoticiaItemProps {
  titulo: string;
  descripcion: string;
  url: string;
  fuente: string;
  gravedad: string;
  fechaNoticia: string | null;
}

export function NoticiaItem({ titulo, descripcion, url, fuente, gravedad, fechaNoticia }: NoticiaItemProps) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="group block py-4">
      <GravedadBadge gravedad={gravedad} />
      <h3 className="mt-1 text-lg font-semibold leading-snug underline-offset-4 group-hover:underline">{titulo}</h3>
      {descripcion && <p className="mt-1 line-clamp-2 text-tinta-2">{descripcion}</p>}
      <p className="mt-1.5 flex gap-3 text-sm text-tinta-2">
        <span className="font-semibold text-tinta">{fuente}</span>
        {fechaArchivo(fechaNoticia)}
      </p>
    </a>
  );
}
