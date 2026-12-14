"use client";

import type { PropuestaHallada } from "@/lib/buscador";
import { Demostracion, type Escena } from "./Demostracion";
import { Resaltado } from "./TextoPlegable";

const ESCRIBIR = 0, CITAR = 2;
const ESCENAS: Escena[] = [
  { ms: 2000, paso: 0 },
  { ms: 2600, paso: 1 },
  { ms: 4200, paso: 2 },
];
const PASOS = ["Escribes con tus palabras", "Aparecen las propuestas", "La IA resume y cita cada una"];

const recortar = (texto: string) => (texto.length <= 64 ? texto.replace(/\.$/, "") : `${texto.slice(0, texto.lastIndexOf(" ", 60))}…`);

/** Cómo responde /preguntar, con una búsqueda real. El resumen del dibujo solo cita las propuestas, sin inventar. */
export function DemoPreguntar({ pregunta, fuentes, terminos }: { pregunta: string; fuentes: PropuestaHallada[]; terminos: string[] }) {
  return (
    <Demostracion escenas={ESCENAS} pasos={PASOS}>
      {(escena, vuelta) => (
        <div className="rounded-xl bg-cedula p-4 sm:p-5">
          <div className="flex min-h-12 items-center rounded-lg border-[1.5px] border-tinta bg-hoja px-3.5 font-medium">
            <span key={vuelta} className={escena === ESCRIBIR ? "escribir" : undefined} style={{ animationTimingFunction: `steps(${pregunta.length})` }}>
              {pregunta}
            </span>
          </div>
          {/* grid-cols-1: sin él, un nombre largo ensancha la página en el teléfono. */}
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <ul className="grid grid-cols-1 gap-2">
              {fuentes.map((f, i) => (
                <li key={f.id} className="flex gap-3 rounded-lg bg-hoja p-3 max-md:nth-[3]:hidden">
                  <span className="font-bold tabular-nums text-rojo">{i + 1}</span>
                  <span
                    style={{ transitionDelay: escena === ESCRIBIR ? "0ms" : `${[0, 70, 120][i]}ms` }}
                    className={`min-w-0 transition-[opacity,transform] duration-300 ease-salida ${
                      escena === ESCRIBIR ? "translate-y-1.5 opacity-0" : ""
                    }`}
                  >
                    <span className="line-clamp-2 text-sm font-semibold leading-snug">
                      <Resaltado texto={f.objetivo} terminos={terminos} />
                    </span>
                    <span className="mt-1 block truncate text-sm text-tinta-2">{f.candidato}, {f.lugar}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div
              className={`rounded-lg border-[1.5px] bg-hoja p-4 transition-colors duration-300 ${
                escena === CITAR ? "border-tinta" : "border-transparent"
              }`}
            >
              <p className={`font-bold transition-colors duration-300 ${escena === CITAR ? "" : "text-tinta-2"}`}>Ejemplo de resumen</p>
              <p className="mt-1.5 text-sm leading-relaxed">
                {fuentes.map((f, i) => (
                  <span
                    key={f.id}
                    style={{ transitionDelay: escena === CITAR ? `${150 + i * 450}ms` : "0ms" }}
                    className={`transition-opacity duration-300 max-md:nth-[3]:hidden ${escena === CITAR ? "" : "opacity-0"}`}
                  >
                    {f.candidato} propone “{recortar(f.objetivo)}”{" "}
                    <span className="inline-flex min-w-5 justify-center rounded bg-cedula px-1 font-bold text-rojo">{i + 1}</span>.{" "}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </div>
      )}
    </Demostracion>
  );
}
