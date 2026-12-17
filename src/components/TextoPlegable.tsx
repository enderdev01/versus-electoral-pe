import { resaltar } from "@/lib/buscador";

/** Desde aquí una propuesta ocupa media pantalla de teléfono; las hay de 1,500 letras. */
const LARGO = 240;

/** Marca en el texto las palabras que se buscaron. */
export function Resaltado({ texto, terminos }: { texto: string; terminos: string[] }) {
  return resaltar(texto, terminos).map((t, i) =>
    t.marcado ? (
      <mark key={i} className="rounded-sm bg-rojo-claro text-rojo-2">{t.texto}</mark>
    ) : (
      t.texto
    )
  );
}

/** Muestra las primeras líneas de un texto largo y lo abre completo. */
export function TextoPlegable({ texto, terminos, className = "" }: { texto: string; terminos?: string[]; className?: string }) {
  const contenido = terminos ? <Resaltado texto={texto} terminos={terminos} /> : texto;
  if (texto.length <= LARGO) return <p className={className}>{contenido}</p>;
  return (
    <details className="group/texto">
      <summary>
        <span className={`line-clamp-4 group-open/texto:line-clamp-none ${className}`}>{contenido}</span>
        <span className="mt-1 inline-flex min-h-8 items-center text-sm font-semibold underline decoration-linea decoration-2 underline-offset-4">
          <span className="group-open/texto:hidden">Leer completa</span>
          <span className="hidden group-open/texto:inline">Mostrar menos</span>
        </span>
      </summary>
    </details>
  );
}
