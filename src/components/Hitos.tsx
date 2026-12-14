import Link from "next/link";
import type { Hito } from "@/lib/calendario";
import { fechaLarga } from "@/lib/fecha";

export function Hitos({ hitos, hoy }: { hitos: Hito[]; /** AAAA-MM-DD */ hoy: string }) {
  return (
    <ol className="mt-4">
      {hitos.map((h) => (
        <li key={h.fecha + h.titulo} className="border-t border-linea py-4 first:border-t-0">
          <p className="font-semibold text-rojo">{h.fecha === hoy ? "Hoy" : (h.fechaTexto ?? fechaLarga(h.fecha))}</p>
          <h3 className="mt-0.5 text-lg font-bold">
            {h.href ? (
              <Link prefetch={false} href={h.href} className="underline decoration-linea decoration-2 underline-offset-4 hover:decoration-rojo">
                {h.titulo}
              </Link>
            ) : (
              h.titulo
            )}
          </h3>
          <p className="mt-1 text-tinta-2">{h.detalle}</p>
        </li>
      ))}
    </ol>
  );
}
