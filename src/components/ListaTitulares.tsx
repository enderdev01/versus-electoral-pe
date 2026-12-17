import { fechaCorta, horaEnLima } from "@/lib/fecha";
import { TEMAS, type Titular } from "@/lib/titulares";
import { NoticiaLink } from "./SmartlinkLink";

/** Cada noticia dice quién la publica, de qué trata, qué pasó y a dónde lleva. Con `porDia`, la fecha va en el título del grupo. */
export function ListaTitulares({ titulares, porDia = false }: { titulares: Titular[]; porDia?: boolean }) {
  return (
    <ul>
      {titulares.map((t) => (
        <li key={t.url} className="border-t border-linea first:border-t-0">
          <NoticiaLink href={t.url} className="group block py-6">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <time dateTime={new Date(t.publicado).toISOString()} className="font-semibold tabular-nums text-tinta-2">
                {porDia ? horaEnLima(t.publicado) : fechaCorta(t.publicado)}
              </time>
              <span className="font-bold">{t.medio}</span>
              <span className="rounded bg-cedula px-2 py-0.5 font-semibold">{TEMAS[t.tema]}</span>
            </span>
            <h3 className="mt-2 max-w-3xl text-xl font-bold leading-snug text-pretty underline-offset-4 group-hover:underline">{t.titulo}</h3>
            {t.bajada && <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-tinta-2">{t.bajada}</p>}
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold">
              Leer en {t.medio}
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 5h5v5M19 5l-8 8M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4" />
              </svg>
            </span>
          </NoticiaLink>
        </li>
      ))}
    </ul>
  );
}
