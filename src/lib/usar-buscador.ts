"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FiltroPropuestas, Hallazgo } from "./buscador";
import type { Aviso, Pedido } from "./buscador.worker";

export interface Consulta {
  pregunta: string;
  filtro: FiltroPropuestas;
  /** La misma consulta como parámetros de /api/preguntar. */
  clave: string;
}

/** Quien ahorra datos o navega muy lento pregunta al servidor: el índice pesa medio mega. */
function convieneBajarlo(): boolean {
  const red = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return typeof Worker !== "undefined" && !red?.saveData && !/2g/.test(red?.effectiveType ?? "");
}

async function buscarEnServidor(clave: string): Promise<Hallazgo> {
  const respuesta = await fetch(`/api/preguntar?${clave}`);
  if (!respuesta.ok) {
    // Sin leer ni cancelar el cuerpo, la conexión queda abierta.
    await respuesta.body?.cancel();
    throw new Error(`HTTP ${respuesta.status}`);
  }
  return respuesta.json() as Promise<Hallazgo>;
}

/**
 * Busca en el navegador en cuanto tiene el índice; hasta entonces, en el
 * servidor. `preparar` baja el índice una vez: llámalo cuando alguien va a escribir.
 */
export function useBuscador(urlIndice: string) {
  const [local, setLocal] = useState(false);
  const worker = useRef<Worker | null>(null);
  const esperas = useRef(new Map<number, (h: Hallazgo) => void>());
  const pedidos = useRef(0);
  const delServidor = useRef(new Map<string, Promise<Hallazgo>>());

  useEffect(
    () => () => {
      worker.current?.terminate();
      worker.current = null;
    },
    []
  );

  const preparar = useCallback(() => {
    if (worker.current || !convieneBajarlo()) return;
    const w = new Worker(new URL("./buscador.worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    w.onmessage = ({ data }: MessageEvent<Aviso>) => {
      if (data.tipo === "listo") setLocal(true);
      else if (data.tipo === "hallazgo") {
        esperas.current.get(data.n)?.(data);
        esperas.current.delete(data.n);
      }
      // "fallo": sin índice se sigue preguntando al servidor.
    };
    w.postMessage({ tipo: "cargar", url: new URL(urlIndice, location.href).href } satisfies Pedido);
  }, [urlIndice]);

  const buscar = useCallback(
    ({ pregunta, filtro, clave }: Consulta): Promise<Hallazgo> => {
      if (local && worker.current) {
        const n = ++pedidos.current;
        worker.current.postMessage({ tipo: "buscar", n, pregunta, filtro } satisfies Pedido);
        return new Promise((listo) => esperas.current.set(n, listo));
      }
      // La misma consulta no sale dos veces: lo que se adelantó al escribir sirve al pulsar Enter.
      let enCurso = delServidor.current.get(clave);
      if (!enCurso) {
        enCurso = buscarEnServidor(clave);
        delServidor.current.set(clave, enCurso);
        enCurso.catch(() => delServidor.current.delete(clave));
      }
      return enCurso;
    },
    [local]
  );

  return { local, preparar, buscar };
}
