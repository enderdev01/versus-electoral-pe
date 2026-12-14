"use client";

import Link from "next/link";
import { useState } from "react";
import { normalize } from "@/lib/normalize";
import { CandidatoAvatar } from "./CandidatoAvatar";

interface CandidatoItem {
  id: number;
  nombre: string;
  partido: string;
  slug: string;
  totalNoticias: number;
}

export function CandidatosList({
  candidatos,
  basePath = "/candidato",
}: {
  candidatos: CandidatoItem[];
  /** Raíz de la ficha de candidato según la elección (/candidato o /alcaldes) */
  basePath?: string;
}) {
  const [search, setSearch] = useState("");
  const q = normalize(search.trim());
  const filtered = candidatos.filter((c) => normalize(`${c.nombre} ${c.partido}`).includes(q));

  return (
    <>
      <label htmlFor="buscar-candidato" className="mb-2 block font-bold">Busca por nombre o partido</label>
      <input
        id="buscar-candidato"
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="campo max-w-md"
      />
      <p role="status" className="mt-3 text-sm text-tinta-2">
        {q ? `${filtered.length} de ${candidatos.length} candidaturas` : `${candidatos.length} candidaturas`}
      </p>

      {filtered.length > 0 ? (
        <ul className="mt-3 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <li key={c.id} className="border-t border-linea">
              <Link prefetch={false} href={`${basePath}/${c.slug}`} className="group flex items-center gap-4 py-4">
                <CandidatoAvatar slug={c.slug} nombre={c.nombre} size={64} />
                <span className="min-w-0">
                  <span className="block font-bold leading-snug underline-offset-4 group-hover:underline">{c.nombre}</span>
                  <span className="mt-0.5 block text-sm text-tinta-2">{c.partido}</span>
                  {c.totalNoticias > 0 && (
                    <span className="mt-0.5 block text-sm text-tinta-2">
                      {c.totalNoticias} {c.totalNoticias === 1 ? "noticia" : "noticias"}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-lg">Nadie coincide con “{search.trim()}”. Prueba solo con el apellido.</p>
      )}
    </>
  );
}
