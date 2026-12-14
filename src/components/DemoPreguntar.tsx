"use client";

import type { ReactNode } from "react";
import type { PropuestaHallada } from "@/lib/buscador";
import { centro, Demostracion, en, MOVER, Puntero, SALIDA, type Guion } from "./Demostracion";
import { PersonaCitada } from "./ResumenIA";
import { Resaltado } from "./TextoPlegable";

export interface EjemploPregunta {
  pregunta: string;
  fuentes: PropuestaHallada[];
  terminos: string[];
}

/** Alto del encabezado de una tarjeta (h-13): lo que queda a la vista cuando baja. */
const ENCABEZADO = 52;

const recortar = (texto: string) => (texto.length <= 48 ? texto.replace(/\.$/, "") : `${texto.slice(0, texto.lastIndexOf(" ", 44))}…`);

function guion(escenario: HTMLElement): Guion {
  const todas = (nombre: string) =>
    [...escenario.querySelectorAll<HTMLElement>(`[data-pieza="${nombre}"]`)].filter((e) => e.offsetParent !== null);
  const [texto] = todas("texto");
  const [boton] = todas("boton");
  const tarjetas = todas("tarjeta");
  const citas = todas("cita");
  const frases = todas("frase");
  const pistas: Guion["pistas"] = [];
  const { clientWidth: ancho, clientHeight: alto } = escenario;

  // Se escribe por palabras, con una pausa entre la primera y las demás, como una persona.
  const letras = texto.textContent!.length;
  const primera = texto.textContent!.indexOf(" ") / letras;
  const tecleo = (propiedad: string, valor: (avance: number) => string) => [
    { t: 120, [propiedad]: valor(0), easing: `steps(${Math.round(letras * primera)})` },
    { t: 480, [propiedad]: valor(primera), easing: "linear" },
    { t: 600, [propiedad]: valor(primera), easing: `steps(${letras - Math.round(letras * primera)})` },
    { t: 1080, [propiedad]: valor(1) },
  ];

  const clic = 1640;
  const baja = clic + 90;
  const resume = baja + 260;
  const porFrase = 560;
  const citada = resume + tarjetas.length * porFrase + 380;
  const final = citada + 1500;

  pistas.push(
    [texto, [...tecleo("clipPath", (a) => `inset(0 ${100 - a * 100}% 0 0)`), { t: final, clipPath: "inset(0 0% 0 0)", easing: `steps(${letras})` }, { t: final + 240, clipPath: "inset(0 100% 0 0)" }]],
    [todas("cursor")[0], tecleo("transform", (a) => `translateX(${(a - 1) * 100}%)`)],
    [todas("cursor")[0].firstElementChild!, [{ t: 0, opacity: 1 }, { t: clic, opacity: 1 }, { t: clic + 1, opacity: 0 }, { t: final, opacity: 0 }]],
    [boton, [{ t: clic, transform: "scale(1)", easing: "ease-out" }, { t: clic + 70, transform: "scale(0.94)", easing: SALIDA }, { t: clic + 260, transform: "scale(1)" }]]
  );

  // Las propuestas llegan mientras se sigue escribiendo, como en el buscador de verdad.
  const apiladas = tarjetas[0].offsetTop !== tarjetas.at(-1)!.offsetTop;
  const desplome = (i: number) => {
    const h = tarjetas[i].offsetHeight - ENCABEZADO;
    // En el teléfono van una bajo otra: la de arriba baja también lo que libera la de abajo.
    return apiladas ? h * (tarjetas.length - i) : h;
  };
  const salto = apiladas ? 3 : 7;
  const numeroCitado = Math.min(1, tarjetas.length - 1);
  for (const [i, tarjeta] of tarjetas.entries()) {
    const llega = 500 + [0, 110, 190][i];
    const cae = baja + [0, 55, 95][i];
    const alto = tarjeta.offsetHeight - ENCABEZADO;
    const y = desplome(i);
    const entera = "inset(0 0 0px 0 round 8px)";
    const plegada = `inset(0 0 ${alto}px 0 round 8px)`;
    pistas.push([
      tarjeta,
      [
        { t: llega, opacity: 0, transform: "translateY(34px) rotate(1.5deg) scale(1)", clipPath: entera, easing: SALIDA },
        { t: llega + 460, opacity: 1, transform: "translateY(0px) rotate(0deg) scale(1)", clipPath: entera },
        { t: cae, opacity: 1, transform: "translateY(0px) rotate(0deg) scale(1)", clipPath: entera, easing: MOVER },
        { t: cae + 420, opacity: 1, transform: `translateY(${y}px) rotate(0deg) scale(1)`, clipPath: plegada },
        ...(i === numeroCitado
          ? [
              { t: citada + 40, transform: `translateY(${y}px) rotate(0deg) scale(1)`, easing: SALIDA },
              { t: citada + 240, transform: `translateY(${y - salto}px) rotate(0deg) scale(1.03)` },
              { t: citada + 900, transform: `translateY(${y - salto}px) rotate(0deg) scale(1.03)`, easing: "ease-in-out" },
              { t: citada + 1150, transform: `translateY(${y}px) rotate(0deg) scale(1)` },
            ]
          : []),
        { t: final + i * 40, opacity: 1, transform: `translateY(${y}px) rotate(0deg) scale(1)`, clipPath: plegada, easing: "ease-in" },
        { t: final + i * 40 + 220, opacity: 0, transform: `translateY(${y + 18}px) rotate(0deg) scale(1)`, clipPath: plegada },
      ],
    ]);
    pistas.push([tarjeta.querySelector("p")!, [{ t: cae, opacity: 1 }, { t: cae + 200, opacity: 0 }]]);
    for (const marca of tarjeta.querySelectorAll("mark")) {
      pistas.push([marca, [{ t: 1040 + i * 70, backgroundSize: "0% 100%", easing: SALIDA }, { t: 1400 + i * 70, backgroundSize: "100% 100%" }]]);
    }
  }

  // El resumen sale palabra por palabra y cada persona viaja de su tarjeta a lo que propone.
  for (const [f, frase] of frases.entries()) {
    const empieza = f === 0 ? resume - 60 : resume + (f - 1) * porFrase + 90;
    const palabras = frase.querySelectorAll("[data-palabra]");
    for (const [j, palabra] of palabras.entries()) {
      const t = empieza + j * 28;
      pistas.push([palabra, [{ t, opacity: 0, transform: "translateY(7px)", easing: SALIDA }, { t: t + 260, opacity: 1, transform: "translateY(0px)" }]]);
    }
    if (f === 0) continue;
    const tarjeta = tarjetas[f - 1];
    const numero = tarjeta.querySelector('[data-pieza="numero"]')!;
    const origen = centro(escenario, numero);
    const destino = centro(escenario, citas[f - 1]);
    const [dx, dy] = [origen.x - destino.x, origen.y + desplome(f - 1) - destino.y];
    // La cara llega primero y sus palabras la siguen.
    const parte = Math.max(empieza - 140, baja + 300 + f * 60);
    pistas.push(
      [
        citas[f - 1],
        [
          { t: parte, opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(1)` },
          { t: parte + 1, opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(1)`, easing: "cubic-bezier(0.5, 0, 0.75, 0.6)" },
          { t: parte + 170, opacity: 1, transform: `translate(${dx * 0.62}px, ${dy * 0.42}px) scale(1.2)`, easing: SALIDA },
          { t: parte + 480, opacity: 1, transform: "translate(0px, 0px) scale(1)" },
        ],
      ],
      // La foto se va de la tarjeta; queda el número, como en la lista de verdad.
      [numero.querySelector("[data-foto]")!, [{ t: parte, opacity: 1 }, { t: parte + 1, opacity: 0 }]],
      [numero, [{ t: parte - 60, transform: "scale(1)", easing: "ease-out" }, { t: parte + 40, transform: "scale(1.12)", easing: SALIDA }, { t: parte + 320, transform: "scale(1)" }]]
    );
  }
  pistas.push([todas("resumen")[0], [{ t: 0, opacity: 0 }, { t: 1, opacity: 1 }, { t: final, opacity: 1, easing: "ease-in" }, { t: final + 180, opacity: 0 }]]);

  // El puntero pregunta, espera leyendo y toca una cita: su tarjeta responde.
  const b = centro(escenario, boton);
  const cita = centro(escenario, citas[numeroCitado]);
  pistas.push([
    todas("puntero")[0],
    [
      en(900, ancho * 0.7, alto * 0.95, { opacity: 0 }),
      en(1040, ancho * 0.72, alto * 0.86),
      en(clic - 70, b.x, b.y + 4),
      en(clic, b.x, b.y + 4, {}, true),
      en(clic + 130, b.x, b.y + 4),
      en(resume + 500, ancho * 0.8, alto * 0.55, { easing: "ease-in-out" }),
      en(citada - 520, ancho * 0.74, alto * 0.6),
      en(citada - 60, cita.x, cita.y + 3),
      en(citada, cita.x, cita.y + 3, {}, true),
      en(citada + 130, cita.x, cita.y + 3),
      en(final - 300, cita.x + 14, cita.y + 18, { easing: "ease-in" }),
      en(final, cita.x + 60, cita.y + 70, { opacity: 0 }),
    ],
  ]);

  return { dura: final + 360, comienzo: 1480, quieto: citada - 90, pistas };
}

function PorPalabras({ texto }: { texto: string }) {
  return texto.split(" ").map((palabra, i) => (
    <span key={i}>
      <span data-palabra className="inline-block">{palabra}</span>{" "}
    </span>
  ));
}

/** Cómo responde /preguntar, con búsquedas reales. El resumen del dibujo solo cita las propuestas, sin inventar. */
export function DemoPreguntar({ titulo, ejemplos }: { titulo: ReactNode; ejemplos: EjemploPregunta[] }) {
  return (
    <Demostracion
      guion={guion}
      titulo={titulo}
      explicacion="Demostración: escribes con tus palabras, las propuestas aparecen mientras escribes y, al preguntar, la IA dice qué proponen, con la foto de cada persona y el número que lleva a su propuesta."
    >
      {(vuelta) => {
        const { pregunta, fuentes, terminos } = ejemplos[vuelta % ejemplos.length];
        return (
          <div className="rounded-xl bg-cedula p-3 sm:p-4">
            <div className="flex gap-2">
              <div className="flex min-h-11 min-w-0 flex-1 items-center rounded-lg border-[1.5px] border-tinta bg-hoja px-3 font-medium sm:px-3.5">
                <span className="relative overflow-hidden whitespace-nowrap">
                  <span data-pieza="texto" className="block pr-0.5">{pregunta}</span>
                  <span data-pieza="cursor" className="absolute inset-y-0.5 inset-x-0">
                    <span className="absolute inset-y-0 right-0 w-0.5 bg-rojo opacity-0" />
                  </span>
                </span>
              </div>
              <span data-pieza="boton" className="flex items-center rounded-lg bg-rojo px-3.5 font-bold text-white max-sm:text-sm sm:px-5">
                Preguntar
              </span>
            </div>
            <div className="relative mt-2.5 h-72 md:h-44 lg:h-37">
              <div data-pieza="resumen" className="absolute inset-x-1 top-0.5 z-10 opacity-0">
                <p data-pieza="frase" className="titular text-xl">
                  <PorPalabras texto={`Qué proponen sobre ${pregunta}`} />
                </p>
                <div className="mt-2 grid gap-2 md:grid-cols-3">
                  {fuentes.map((f, i) => (
                    <div key={f.id} data-pieza="frase" className="flex gap-2 max-md:nth-[3]:hidden">
                      <span data-pieza="cita" className="h-max">
                        <PersonaCitada persona={f} numero={i + 1} size={40} />
                      </span>
                      <p className="min-w-0 text-[0.9375rem] font-semibold leading-snug">
                        <PorPalabras texto={recortar(f.objetivo)} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <ul className="grid h-full grid-cols-1 gap-2 max-md:grid-rows-2 md:grid-cols-3">
                {fuentes.map((f, i) => (
                  <li key={f.id} data-pieza="tarjeta" className="min-h-0 rounded-lg bg-hoja max-md:nth-[3]:hidden">
                    <div className="flex h-13 items-center gap-2.5 px-3">
                      <span data-pieza="numero">
                        <PersonaCitada persona={f} numero={i + 1} size={36} />
                      </span>
                      <span className="min-w-0 text-sm leading-tight">
                        <span className="block truncate font-semibold">{f.candidato}</span>
                        <span className="block truncate text-tinta-2">{f.lugar}</span>
                      </span>
                    </div>
                    <p className="barrido mx-3 line-clamp-4 text-[0.9375rem] font-semibold leading-snug">
                      <Resaltado texto={f.objetivo} terminos={terminos} />
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <Puntero />
          </div>
        );
      }}
    </Demostracion>
  );
}
