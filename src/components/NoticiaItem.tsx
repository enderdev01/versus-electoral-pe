import { fechaArchivo } from "@/lib/fecha";
import { bajadaDe, titularSinMedio } from "@/lib/texto-noticia";
import { GravedadBadge } from "./GravedadBadge";
import { NoticiaLink } from "./SmartlinkLink";

interface NoticiaItemProps {
  titulo: string;
  descripcion: string;
  url: string;
  fuente: string;
  gravedad: string;
  fechaNoticia: string | null;
}

export function NoticiaItem({ titulo, descripcion, url, fuente, gravedad, fechaNoticia }: NoticiaItemProps) {
  const titular = titularSinMedio(titulo, fuente);
  const bajada = bajadaDe(descripcion, titular);
  return (
    <NoticiaLink href={url} className="group block py-4">
      <GravedadBadge gravedad={gravedad} />
      <h3 className="mt-1 max-w-3xl text-lg font-semibold leading-snug underline-offset-4 group-hover:underline">{titular}</h3>
      {bajada && <p className="mt-1 max-w-3xl text-tinta-2">{bajada}</p>}
      <p className="mt-1.5 flex gap-3 text-sm text-tinta-2">
        <span className="font-semibold text-tinta">{fuente}</span>
        {fechaArchivo(fechaNoticia)}
      </p>
    </NoticiaLink>
  );
}
