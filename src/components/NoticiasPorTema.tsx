"use client";

import { useState } from "react";
import { TEMAS, type Tema, type Titular } from "@/lib/titulares";
import { ListaTitulares } from "./ListaTitulares";

const POR_PAGINA = 20;

export function NoticiasPorTema({ titulares }: { titulares: Titular[] }) {
  const [tema, setTema] = useState<Tema | null>(null);
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const temas = (Object.keys(TEMAS) as Tema[]).filter((t) => titulares.some((n) => n.tema === t));
  const filtrados = tema ? titulares.filter((n) => n.tema === tema) : titulares;

  function filtrar(nuevo: Tema | null) {
    setTema(nuevo);
    setVisibles(POR_PAGINA);
  }

  return (
    <>
      <div role="group" aria-label="Filtrar por tema" className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="ficha" aria-pressed={tema === null} onClick={() => filtrar(null)}>Todas</button>
        {temas.map((t) => (
          <button key={t} type="button" className="ficha" aria-pressed={tema === t} onClick={() => filtrar(t)}>{TEMAS[t]}</button>
        ))}
      </div>
      <ListaTitulares titulares={filtrados.slice(0, visibles)} />
      {filtrados.length > visibles && (
        <button type="button" className="boton-2 mt-4 max-sm:w-full" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
          Ver más noticias ({filtrados.length - visibles})
        </button>
      )}
    </>
  );
}
