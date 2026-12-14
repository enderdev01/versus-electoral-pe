/** Desde aquí una propuesta ocupa media pantalla de teléfono; las hay de 1,500 letras. */
const LARGO = 240;

/** Muestra las primeras líneas de un texto largo y lo abre completo. */
export function TextoPlegable({ texto, className = "" }: { texto: string; className?: string }) {
  if (texto.length <= LARGO) return <p className={className}>{texto}</p>;
  return (
    <details className="group/texto">
      <summary>
        <span className={`line-clamp-4 group-open/texto:line-clamp-none ${className}`}>{texto}</span>
        <span className="mt-1 inline-flex min-h-8 items-center text-sm font-semibold underline decoration-linea decoration-2 underline-offset-4">
          <span className="group-open/texto:hidden">Leer completa</span>
          <span className="hidden group-open/texto:inline">Mostrar menos</span>
        </span>
      </summary>
    </details>
  );
}
