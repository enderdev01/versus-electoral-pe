"use client";

import { useEffect, useState } from "react";

type Estado = "pensando" | "escribiendo" | "listo" | "cortado" | "nada";

/**
 * Resumen de las propuestas que el visitante tiene delante. Se lee mientras se
 * escribe. Úsalo con una key por consulta: cada montaje es una llamada a la IA.
 */
export function ResumenIA({ pregunta, ids }: { pregunta: string; ids: number[] }) {
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<Estado>("pensando");
  const url = `/api/preguntar/resumen?${new URLSearchParams({ q: pregunta, ids: ids.join(",") })}`;

  useEffect(() => {
    const control = new AbortController();
    let leido = "";
    async function leer() {
      const respuesta = await fetch(url, { signal: control.signal });
      if (respuesta.status !== 200 || !respuesta.body) {
        // Sin leer ni cancelar el cuerpo, la conexión queda abierta.
        await respuesta.body?.cancel();
        return setEstado("nada");
      }
      const lector = respuesta.body.getReader();
      const letras = new TextDecoder();
      for (let parte = await lector.read(); !parte.done; parte = await lector.read()) {
        leido += letras.decode(parte.value, { stream: true });
        setTexto(leido);
        setEstado("escribiendo");
      }
      setEstado("listo");
    }
    leer().catch(() => {
      if (!control.signal.aborted) setEstado(leido ? "cortado" : "nada");
    });
    return () => control.abort();
  }, [url]);

  if (estado === "nada") return null;
  return (
    <section aria-labelledby="resumen-ia" className="aparecer mb-10 rounded-xl bg-cedula p-5 sm:p-6">
      <h2 id="resumen-ia" className="text-xl font-bold">Resumen con IA</h2>
      <div aria-live="polite" aria-busy={estado === "pensando" || estado === "escribiendo"} className="mt-2 max-w-3xl min-h-[5.5rem] text-lg leading-relaxed">
        {estado === "pensando" ? (
          <>
            <span className="sr-only">Leyendo {ids.length} propuestas…</span>
            <span className="esqueleto mt-2 block h-4 w-full" />
            <span className="esqueleto mt-3.5 block h-4 w-11/12" />
            <span className="esqueleto mt-3.5 block h-4 w-3/5" />
          </>
        ) : (
          <TextoConCitas texto={texto} />
        )}
      </div>
      {estado === "cortado" && <p className="mt-2 font-semibold">La respuesta se cortó y el resumen quedó incompleto.</p>}
      <p className="mt-3 text-sm text-tinta-2">
        Puede equivocarse: los números llevan a cada propuesta original. Tu pregunta se envía a un servicio de IA, así que no pongas datos personales.
      </p>
    </section>
  );
}

/** Cada tramo aparece con suavidad al llegar, y cada [n] enlaza a su propuesta. */
function TextoConCitas({ texto }: { texto: string }) {
  const tramos = texto.match(/[\s\S]*?(?:\[\d+\])+[.,;!?]?(?=\s|$)|[\s\S]+$/g) ?? [];
  return (
    <p>
      {tramos.map((tramo, i) => (
        <span key={i} className="aparecer">
          {tramo.split(/(\[\d+\])/).map((parte, j) => {
            const cita = parte.match(/^\[(\d+)\]$/)?.[1];
            return cita ? (
              <a
                key={j}
                href={`#fuente-${cita}`}
                aria-label={`Ver propuesta ${cita}`}
                className="mx-0.5 inline-flex min-w-7 justify-center rounded bg-hoja px-1.5 text-base font-bold text-rojo transition-colors duration-200 hover:bg-rojo hover:text-white"
              >
                {cita}
              </a>
            ) : (
              parte
            );
          })}
        </span>
      ))}
    </p>
  );
}
