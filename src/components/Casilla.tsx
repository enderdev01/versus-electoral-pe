/**
 * La casilla de la cédula, vacía o marcada con aspa. Es la marca del sitio y
 * también el estado de cada promesa. Decorativa: el texto al lado dice lo mismo.
 */
export function Casilla({
  marcada = false,
  trazar = false,
  className = "size-6",
}: {
  marcada?: boolean;
  /** Dibuja el aspa al aparecer; solo como respuesta a una acción. */
  trazar?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} fill="none" aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="9" fill="#fff" stroke="var(--color-tinta)" strokeWidth="5" />
      {marcada && (
        <g className={trazar ? "aspa-trazo" : undefined} stroke="var(--color-rojo)" strokeWidth="9" strokeLinecap="round">
          <path pathLength={1} d="M18 17C27 27 38 39 47 48" />
          <path pathLength={1} d="M47 16C37 25 26 38 17 48" />
        </g>
      )}
    </svg>
  );
}
