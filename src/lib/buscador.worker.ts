import { crearBuscador, type Buscador, type FiltroPropuestas, type Hallazgo, type IndicePlanes } from "./buscador";

/** El índice se arma y se consulta fuera del hilo principal: escribir nunca se traba. */

export type Pedido = { tipo: "cargar"; url: string } | { tipo: "buscar"; n: number; pregunta: string; filtro: FiltroPropuestas };
export type Aviso = { tipo: "listo" } | { tipo: "fallo" } | ({ tipo: "hallazgo"; n: number } & Hallazgo);

let buscar: Buscador | null = null;
const avisar = (aviso: Aviso) => postMessage(aviso);

addEventListener("message", async ({ data }: MessageEvent<Pedido>) => {
  if (data.tipo === "buscar") {
    if (buscar) avisar({ tipo: "hallazgo", n: data.n, ...buscar(data.pregunta, data.filtro) });
    return;
  }
  try {
    const respuesta = await fetch(data.url);
    if (!respuesta.ok) throw new Error();
    buscar = crearBuscador((await respuesta.json()) as IndicePlanes);
    avisar({ tipo: "listo" });
  } catch {
    avisar({ tipo: "fallo" });
  }
});
