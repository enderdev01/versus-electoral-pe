import { createHash } from "node:crypto";
import { ambitoDeGobierno, autoridades } from "./autoridades";
import { crearBuscador, palabras, type Buscador, type FiltroPropuestas, type Hallazgo, type IndicePlanes, type PropuestaHallada } from "./buscador";
import { AMBITO_PROVINCIAL, CANDIDATO_MUNICIPAL_BY_SLUG, DISTRITO_BY_SLUG } from "./municipales";
import { PLANES } from "./planes-gobierno";
import { metaLegible } from "./temas-plan";

/** Las 7,020 propuestas oficiales en el servidor. Alimenta /preguntar y el índice que baja el navegador. */

function armarIndice(): IndicePlanes {
  const ganadores = new Set([...autoridades().values()].map((a) => a.plan?.jneId));
  const indice: IndicePlanes = { planes: [], filas: [] };
  for (const [slug, plan] of Object.entries(PLANES)) {
    const candidato = CANDIDATO_MUNICIPAL_BY_SLUG.get(slug);
    if (!candidato) continue;
    indice.planes.push({
      candidato: candidato.nombre,
      partido: candidato.partido,
      slug,
      ambito: candidato.ambito,
      lugar:
        candidato.ambito === AMBITO_PROVINCIAL
          ? "Lima Metropolitana"
          : (DISTRITO_BY_SLUG.get(candidato.ambito)?.nombre ?? candidato.ambito),
      gano: ganadores.has(plan.jneId),
    });
    for (const p of plan.propuestas) {
      // El problema no se muestra en la lista: viajan solo sus palabras.
      const problema = [...new Set(palabras(p.problema))].join(" ");
      indice.filas.push([p.jneId, indice.planes.length - 1, p.dimension, p.objetivo, metaLegible(p), problema]);
    }
  }
  return indice;
}

interface Datos {
  json: string;
  version: string;
  buscar: Buscador;
  porId: Map<number, PropuestaHallada>;
}

let datos: Datos | null = null;

function obtenerDatos(): Datos {
  if (datos) return datos;
  const indice = armarIndice();
  const json = JSON.stringify(indice);
  datos = {
    json,
    version: createHash("sha256").update(json).digest("hex").slice(0, 12),
    buscar: crearBuscador(indice),
    porId: new Map(
      indice.filas.map(([id, p, dimension, objetivo, meta]) => {
        const { candidato, partido, slug, lugar, gano } = indice.planes[p];
        return [id, { id, dimension, objetivo, meta, candidato, partido, slug, lugar, gano }];
      })
    ),
  };
  return datos;
}

/** El índice completo como texto JSON; crearBuscador lo lee en el navegador. */
export const indiceJson = (): string => obtenerDatos().json;

/** Dirección que cambia solo si cambian los datos, para guardarlo en caché sin vencimiento. */
export const urlIndice = (): string => `/api/preguntar/indice?v=${obtenerDatos().version}`;

/** Propuestas que mejor responden a la pregunta; como máximo dos por plan para no repetir a uno solo. */
export function buscarPropuestas(pregunta: string, filtro: FiltroPropuestas = {}): Hallazgo {
  const ambito = filtro.ambito ? (ambitoDeGobierno(filtro.ambito) ?? undefined) : undefined;
  return obtenerDatos().buscar(pregunta, { ...filtro, ambito });
}

/** Las propuestas de esos números, en ese orden; null si alguno no existe. */
export function propuestasPorId(ids: number[]): PropuestaHallada[] | null {
  const halladas = ids.map((id) => obtenerDatos().porId.get(id));
  return halladas.every((p) => p !== undefined) ? halladas : null;
}
