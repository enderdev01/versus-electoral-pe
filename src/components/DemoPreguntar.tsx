"use client";

import type { CSSProperties, ReactNode } from "react";
import type { PropuestaHallada } from "@/lib/buscador";
import { Demostracion, type Escena } from "./Demostracion";
import { Resaltado } from "./TextoPlegable";

const ESCRIBIR = 0, HALLAR = 1, CITAR = 2;
const ESCENAS: Escena[] = [
  { ms: 1000, paso: 0 },
  { ms: 1700, paso: 1 },
  { ms: 3000, paso: 2 },
];
const PASOS = ["Escribes con tus palabras", "Aparecen las propuestas", "La IA resume y cita cada una"];

const recortar = (texto: string) => (texto.length <= 48 ? texto.replace(/\.$/, "") : `${texto.slice(0, texto.lastIndexOf(" ", 44))}…`);

/**
 * Cómo responde /preguntar, con una búsqueda real. Las tarjetas bajan hasta dejar solo
 * su encabezado y el resumen ocupa el espacio: citas y fuentes se ven juntas en poca altura.
 * El resumen del dibujo solo cita las propuestas, sin inventar.
 */
export function DemoPreguntar({
  titulo,
  pregunta,
  fuentes,
  terminos,
}: {
  titulo: ReactNode;
  pregunta: string;
  fuentes: PropuestaHallada[];
  terminos: string[];
}) {
  return (
    <Demostracion escenas={ESCENAS} pasos={PASOS} titulo={titulo}>
      {(escena, vuelta) => (
        <div className="rounded-xl bg-cedula p-3 sm:p-4">
          <div className="flex min-h-11 items-center rounded-lg border-[1.5px] border-tinta bg-hoja px-3.5 font-medium">
            <span
              key={vuelta}
              className={`relative overflow-hidden whitespace-nowrap ${escena === ESCRIBIR ? "escribir" : ""}`}
              style={{ "--letras": pregunta.length } as CSSProperties}
            >
              <span>{pregunta}</span>
            </span>
          </div>
          <div className="relative mt-2.5 h-72 md:h-37">
            <p className="absolute inset-x-1 top-0 line-clamp-6 md:line-clamp-3 text-[0.9375rem] leading-relaxed">
              {["Ejemplo de resumen.", ...fuentes].map((f, i) => (
                <span
                  key={i}
                  style={{ transitionDelay: escena === CITAR ? `${[160, 260, 520, 740][i]}ms` : "0ms" }}
                  className={`transition-opacity max-md:nth-[4]:hidden ${escena === CITAR ? "duration-300" : "opacity-0 duration-150"}`}
                >
                  {typeof f === "string" ? (
                    <strong>{f} </strong>
                  ) : (
                    <>
                      {f.candidato} propone “{recortar(f.objetivo)}”{" "}
                      <span
                        style={{ animationDelay: `${[0, 340, 600, 820][i]}ms` }}
                        className={`inline-flex min-w-5 justify-center rounded bg-rojo px-1 font-bold leading-snug text-white ${escena === CITAR ? "brotar" : ""}`}
                      >
                        {i}
                      </span>
                      .{" "}
                    </>
                  )}
                </span>
              ))}
            </p>
            <ul className="grid h-full grid-cols-1 gap-2 max-md:grid-rows-2 md:grid-cols-3">
              {fuentes.map((f, i) => (
                <li
                  key={f.id}
                  style={escena === ESCRIBIR ? undefined : { transitionDelay: `${[0, 70, 120][i]}ms` }}
                  className={`min-h-0 rounded-lg bg-hoja max-md:nth-[3]:hidden ${
                    // Al volver a empezar se desvanecen donde están y recién ocultas regresan a su punto de partida.
                    escena === ESCRIBIR
                      ? "[transition:opacity_150ms_ease,translate_0s_150ms,clip-path_0s_150ms]"
                      : "transition-[translate,opacity,clip-path] duration-500 ease-salida"
                  } ${
                    escena === CITAR
                      ? // Cada tarjeta baja hasta el borde; en el teléfono la primera salta además la altura de la segunda.
                        "translate-y-[calc(100%-3.25rem)] [clip-path:inset(0_0_calc(100%-3.25rem)_0_round_0.5rem)] max-md:first:translate-y-[calc(200%-6.5rem)]"
                      : escena === ESCRIBIR
                        ? "translate-y-7 opacity-0 [clip-path:inset(0_0_0_0_round_0.5rem)]"
                        : "[clip-path:inset(0_0_0_0_round_0.5rem)]"
                  }`}
                >
                  <div className="flex h-13 items-center gap-2.5 px-3">
                    <span
                      style={{ animationDelay: `${[340, 600, 820][i]}ms` }}
                      className={`inline-flex size-6 shrink-0 items-center justify-center rounded bg-rojo text-sm font-bold tabular-nums text-white ${escena === CITAR ? "brotar" : ""}`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 text-sm leading-tight">
                      <span className="block truncate font-semibold">{f.candidato}</span>
                      <span className="block truncate text-tinta-2">{f.lugar}</span>
                    </span>
                  </div>
                  <p
                    className={`mx-3 line-clamp-4 text-[0.9375rem] font-semibold leading-snug transition-opacity duration-200 ${
                      escena === HALLAR ? "barrer" : "opacity-0"
                    }`}
                  >
                    <Resaltado texto={f.objetivo} terminos={terminos} />
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Demostracion>
  );
}
