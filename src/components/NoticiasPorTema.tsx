"use client";

import { useState } from "react";
import { diaEnLima, fechaConDia } from "@/lib/fecha";
import { TEMAS, type Tema, type Titular } from "@/lib/titulares";
import { ListaTitulares } from "./ListaTitulares";
import { openSmartlinkOnce } from "./SmartlinkLink";

const POR_PAGINA = 15;

export function NoticiasPorTema({ titulares }: { titulares: Titular[] }) {
  const [tema, setTema] = useState<Tema | null>(null);
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const deTema = (t: Tema) => titulares.filter((n) => n.tema === t);
  const temas = (Object.keys(TEMAS) as Tema[]).filter((t) => deTema(t).length > 0);
  const filtrados = tema ? deTema(tema) : titulares;

  // Ya vienen de la más reciente a la más antigua. Sin Map.groupBy: falta en los iPhone anteriores a iOS 17.4.
  const dias = new Map<string, Titular[]>();
  for (const t of filtrados.slice(0, visibles)) {
    const dia = diaEnLima(t.publicado);
    dias.set(dia, [...(dias.get(dia) ?? []), t]);
  }

  function filtrar(nuevo: Tema | null) {
    setTema(nuevo);
    setVisibles(POR_PAGINA);
  }

  return (
    <>
      <div role="group" aria-label="Filtrar por tema" className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="ficha" aria-pressed={tema === null} onClick={() => filtrar(null)}>
          Todas ({titulares.length})
        </button>
        {temas.map((t) => (
          <button key={t} type="button" className="ficha" aria-pressed={tema === t} onClick={() => filtrar(t)}>
            {TEMAS[t]} ({deTema(t).length})
          </button>
        ))}
      </div>
      {[...dias].map(([dia, delDia]) => (
        <section key={dia} className="mt-8 border-t-2 border-tinta lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
          <h2 className="titular pt-5 text-2xl lg:sticky lg:top-16 lg:self-start">{fechaConDia(dia)}</h2>
          <ListaTitulares titulares={delDia} porDia />
        </section>
      ))}
      {filtrados.length > visibles && (
        <button
          type="button"
          className="boton-2 mt-4 max-sm:w-full"
          onClick={() => {
            openSmartlinkOnce();
            setVisibles((v) => v + POR_PAGINA);
          }}
        >
          Ver más noticias ({filtrados.length - visibles})
        </button>
      )}
    </>
  );
}
