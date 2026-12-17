import Link from "next/link";

/**
 * Estado vacío para una elección cuyo padrón todavía no está cargado.
 * No inventamos candidatos: hasta que el JNE publique las listas inscritas,
 * la sección se muestra explícitamente como pendiente.
 */
export function SinDatosEleccion({
  titulo = "Todavía no hay candidatos inscritos",
  detalle = "Los publicaremos cuando el JNE difunda las listas.",
  ctaHref = "/elecciones",
  ctaLabel = "Ver otras elecciones",
}: {
  titulo?: string;
  detalle?: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="hoja max-w-2xl p-6">
      <h2 className="text-xl font-bold">{titulo}</h2>
      <p className="mt-2 text-tinta-2">{detalle}</p>
      <Link prefetch={false} href={ctaHref} className="boton mt-5">{ctaLabel}</Link>
    </div>
  );
}
