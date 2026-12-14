import { fechaCorta } from "@/lib/fecha";
import type { Titular } from "@/lib/titulares";

export function ListaTitulares({ titulares }: { titulares: Titular[] }) {
  return (
    <ul className="mt-4">
      {titulares.map((t) => (
        <li key={t.url} className="border-t border-linea first:border-t-0">
          <a href={t.url} target="_blank" rel="noopener noreferrer" className="group block py-4">
            <span className="text-lg font-semibold leading-snug underline-offset-4 group-hover:underline">{t.titulo}</span>
            <span className="mt-1.5 flex gap-3 text-sm text-tinta-2">
              <span className="font-semibold text-tinta">{t.medio}</span>
              <time dateTime={new Date(t.publicado).toISOString()}>{fechaCorta(t.publicado)}</time>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
