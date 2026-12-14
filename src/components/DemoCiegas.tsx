"use client";

import type { Ronda } from "@/lib/a-ciegas";
import { CandidatoAvatar } from "./CandidatoAvatar";
import { Casilla } from "./Casilla";
import { centro, Demostracion, en, MOVER, Puntero, SALIDA, type Cuadro, type Guion } from "./Demostracion";

/** Cada ronda va más rápida que la anterior: la primera enseña, las demás ya se entienden. */
const RITMO = [2300, 1850, 1700];
const CLIC_ANTES_DEL_FIN = 550;

/** Cada vuelta marca lo contrario que la anterior, para no favorecer a nadie. */
const elegidaEn = (ronda: number, vuelta: number) => (ronda + vuelta) % 2;

const pose = (x: number, y: number, giro = 0, escala = 1) => `translate(${x}px, ${y}px) rotate(${giro}deg) scale(${escala})`;

function guion(escenario: HTMLElement, vuelta: number): Guion {
  const pieza = (nombre: string) => escenario.querySelector(`[data-pieza="${nombre}"]`)!;
  const medida = (nombre: string) => centro(escenario, pieza(nombre));
  const pistas: Guion["pistas"] = [];
  const rondas = escenario.querySelectorAll("[data-ronda]").length;
  const { clientWidth: ancho, clientHeight: alto } = escenario;
  let desde = { x: ancho * 0.55, y: alto * 0.85 };
  const puntero: Cuadro[] = [en(0, desde.x, desde.y, { opacity: 0 })];

  let t = 0;
  let quieto = 0;
  for (let r = 0; r < rondas; r++) {
    const si = elegidaEn(r, vuelta);
    const no = 1 - si;
    const clic = t + RITMO[r] - CLIC_ANTES_DEL_FIN;
    const sale = clic + 460;
    const lado = (i: number) => (i === 0 ? -1 : 1);
    const entra = (i: number): Cuadro[] => [
      { t: t + i * 80, opacity: 0, transform: pose(lado(i) * 44, -36, lado(i) * 6), easing: SALIDA },
      { t: t + i * 80 + 420, opacity: 1, transform: pose(0, 0) },
    ];

    // El puntero duda: lee la que no va a marcar, vuelve y marca la otra.
    const duda = medida(`carta-${r}-${no}`);
    const meta = medida(`casilla-${r}-${si}`);
    const llega = t + RITMO[r] * 0.34;
    const seVa = t + RITMO[r] * 0.42;
    puntero.push(
      en(t + RITMO[r] * 0.16, desde.x, desde.y),
      en(llega, duda.x - duda.ancho * 0.12, duda.y - 6, { easing: "ease-in-out" }),
      en(seVa, duda.x - duda.ancho * 0.02, duda.y + 6),
      en(clic - 70, meta.x, meta.y),
      en(clic, meta.x, meta.y, {}, true),
      en(clic + 130, meta.x, meta.y)
    );
    desde = meta;
    // Con el aspa ya trazada y antes de que la otra tarjeta se atenúe: todo se lee.
    if (r === 0) quieto = clic + 275;

    const hueco = medida(`hueco-${r}`);
    const carta = medida(`carta-${r}-${si}`);
    const [dx, dy, talla] = [hueco.x - carta.x, hueco.y - carta.y, hueco.ancho / carta.ancho];
    pistas.push(
      [
        pieza(`carta-${r}-${si}`),
        [
          ...entra(si),
          { t: clic, opacity: 1, transform: pose(0, 0), borderColor: "transparent", easing: "ease-out" },
          { t: clic + 70, opacity: 1, transform: pose(0, 0, 0, 0.98), borderColor: "var(--color-tinta)", easing: SALIDA },
          { t: sale, opacity: 1, transform: pose(0, -4, 0, 1.02), borderColor: "var(--color-tinta)", easing: MOVER },
          { t: sale + 340, opacity: 1, transform: pose(dx * 0.92, dy * 0.9, lado(si) * -5, talla * 1.3) },
          { t: sale + 420, opacity: 0, transform: pose(dx, dy, 0, talla), borderColor: "var(--color-tinta)" },
        ],
      ],
      [
        pieza(`carta-${r}-${no}`),
        [
          ...entra(no),
          { t: llega - 40, opacity: 1, transform: pose(0, 0), easing: SALIDA },
          { t: llega + 120, opacity: 1, transform: pose(0, -5) },
          { t: seVa, opacity: 1, transform: pose(0, -5), easing: SALIDA },
          { t: seVa + 200, opacity: 1, transform: pose(0, 0) },
          { t: clic + 280, opacity: 1, transform: pose(0, 0), easing: SALIDA },
          { t: sale - 20, opacity: 0.5, transform: pose(0, 4, 0, 0.97), easing: "ease-in-out" },
          { t: sale + 260, opacity: 0, transform: pose(lado(no) * 36, 48, lado(no) * 7, 0.94) },
        ],
      ],
      [pieza(`casilla-${r}-${si}`).querySelector("g")!, [{ t: clic, opacity: 0 }, { t: clic + 1, opacity: 1 }]],
      [
        pieza(`ficha-${r}`),
        [
          { t: sale + 330, opacity: 0, scale: 0.5, easing: SALIDA },
          { t: sale + 450, opacity: 1, scale: 1.18, easing: "ease-in-out" },
          { t: sale + 620, opacity: 1, scale: 1 },
        ],
      ]
    );
    for (const [i, trazo] of pieza(`casilla-${r}-${si}`).querySelectorAll("path").entries()) {
      pistas.push([
        trazo,
        [
          { t: clic + i * 100, strokeDasharray: "1", strokeDashoffset: "1", easing: SALIDA },
          { t: clic + i * 100 + 170, strokeDasharray: "1", strokeDashoffset: "0" },
        ],
      ]);
    }
    t = sale + 160;
  }

  // Las fichas marcadas suben, crecen y al girar dejan ver de quién eran.
  const revela = t + 240;
  const final = revela + 2400;
  puntero.push(en(revela - 60, ancho * 0.6, alto * 0.9, { opacity: 0 }));
  for (let r = 0; r < rondas; r++) {
    const a = revela + r * 130;
    const hueco = medida(`hueco-${r}`);
    const ficha = medida(`resultado-${r}`);
    const giro = (x: number, y: number, escala: number, grados: number) =>
      `translate(${x}px, ${y}px) scale(${escala}) rotateY(${grados}deg)`;
    pistas.push(
      [
        pieza(`resultado-${r}`),
        [
          { t: a, transform: giro(hueco.x - ficha.x, hueco.y - ficha.y, hueco.ancho / ficha.ancho, -180), easing: SALIDA },
          // Mientras se leen los nombres siguen girando apenas, como fichas recién volteadas.
          { t: a + 760, transform: giro(0, 0, 1, 9), easing: "ease-in-out" },
          { t: final + r * 50, transform: giro(0, 0, 1, -9), easing: "ease-in-out" },
          { t: final + r * 50 + 220, transform: giro(0, -20, 0.97, -9) },
        ],
      ],
      [
        pieza(`velo-${r}`),
        [{ t: a, opacity: 0 }, { t: a + 1, opacity: 1 }, { t: final + r * 50, opacity: 1 }, { t: final + r * 50 + 220, opacity: 0 }],
      ]
    );
    // La ficha de la bandeja se convierte en la tarjeta: desaparece justo cuando esta sale.
    const pista = pistas.find(([p]) => p === pieza(`ficha-${r}`))![1];
    pista.push({ t: a, opacity: 1, scale: 1 }, { t: a + 1, opacity: 0, scale: 1 });
  }
  const cambia = revela + 440;
  pistas.push(
    [pieza("puntero"), puntero],
    [pieza("bandeja"), [{ t: cambia, opacity: 1 }, { t: cambia + 160, opacity: 0 }, { t: final + 180, opacity: 0 }, { t: final + 340, opacity: 1 }]],
    [
      pieza("autores"),
      [
        { t: cambia + 160, opacity: 0, transform: "translateY(8px)", easing: SALIDA },
        { t: cambia + 480, opacity: 1, transform: "translateY(0px)" },
        { t: final, opacity: 1, transform: "translateY(0px)" },
        { t: final + 160, opacity: 0, transform: "translateY(0px)" },
      ],
    ]
  );

  return { dura: final + 340, comienzo: 500, quieto, pistas };
}

/** El juego en miniatura: un puntero juega rondas reales seguidas y al final se ve de quién eran las marcadas. */
export function DemoCiegas({ rondas }: { rondas: Ronda[] }) {
  return (
    <Demostracion
      guion={guion}
      explicacion="Demostración: lees dos propuestas sin nombre, marcas la que prefieres en cada ronda y al final ves de quién era cada una."
    >
      {(vuelta) => (
        <div className="relative h-104 sm:h-76">
          <div className="absolute inset-x-0 bottom-14 top-0">
            {rondas.map((ronda, r) => (
              <div
                key={r}
                data-ronda
                style={{ zIndex: rondas.length - r }}
                className="absolute inset-0 grid grid-cols-1 grid-rows-2 gap-3 sm:grid-cols-2 sm:grid-rows-1"
              >
                {ronda.opciones.map((o, i) => (
                  <div
                    key={o.id}
                    data-pieza={`carta-${r}-${i}`}
                    className={`flex items-start justify-between gap-3 rounded-xl border-2 border-transparent bg-hoja p-4 shadow-[0_2px_10px_rgb(23_22_58/0.08)] sm:p-5 ${r > 0 ? "opacity-0" : ""}`}
                  >
                    <p className="line-clamp-5 font-semibold leading-snug sm:line-clamp-7 xl:text-lg">{o.objetivo}</p>
                    <span data-pieza={`casilla-${r}-${i}`} className="shrink-0 [&_g]:opacity-0">
                      <Casilla marcada className="size-10" />
                    </span>
                  </div>
                ))}
              </div>
            ))}
            <div className="absolute inset-0 grid grid-cols-1 grid-rows-3 gap-3 sm:grid-cols-3 sm:grid-rows-1">
              {rondas.map((ronda, r) => {
                const { candidato } = ronda.opciones[elegidaEn(r, vuelta)];
                return (
                  // La transparencia va en la capa de afuera: en la misma que gira aplanaría el 3D.
                  <div key={r} data-pieza={`velo-${r}`} className="opacity-0 [perspective:900px]">
                    <div data-pieza={`resultado-${r}`} className="relative size-full transform-3d">
                      <div className="absolute inset-0 flex items-center gap-3 rounded-xl bg-hoja p-3 backface-hidden sm:flex-col sm:items-start sm:justify-center sm:p-4">
                        <CandidatoAvatar slug={candidato.slug} nombre={candidato.nombre} size={72} />
                        <span className="min-w-0 sm:w-full">
                          <span className="line-clamp-3 font-bold leading-tight">{candidato.nombre}</span>
                          <span className="mt-1 line-clamp-2 text-sm leading-snug text-tinta-2">{candidato.partido}</span>
                        </span>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-hoja text-5xl font-extrabold text-tinta-2 backface-hidden rotate-y-180">
                        ?
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p data-pieza="autores" className="absolute bottom-0 left-0 flex h-11 items-center font-semibold opacity-0">Estas personas las propusieron</p>
          <div data-pieza="bandeja" className="absolute bottom-0 left-0 flex h-11 items-center gap-2">
            <span className="mr-1 font-semibold">Tus marcas</span>
            {rondas.map((_, r) => (
              <span key={r} data-pieza={`hueco-${r}`} className="relative size-10 rounded-lg border-2 border-dashed border-tinta/30">
                <span data-pieza={`ficha-${r}`} className="absolute -inset-0.5 opacity-0">
                  <Casilla marcada className="size-full" />
                </span>
              </span>
            ))}
          </div>
          <Puntero />
        </div>
      )}
    </Demostracion>
  );
}
