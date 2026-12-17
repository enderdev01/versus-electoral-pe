/**
 * El formato en que la IA resume y la página lo lee, línea por línea:
 *
 *   # Respuesta en una frase
 *   ## Idea en común
 *   [3] Lo que propone esa fuente
 *
 * Es puro: lo usan el servidor, para dejar pasar solo lo comprobable, y el
 * navegador, para dibujarlo mientras llega.
 */

/** Va en la dirección del resumen: la CDN guarda respuestas de despliegues anteriores. Súbela si cambian el formato o las instrucciones. */
export const VERSION_RESUMEN = "2";

export interface Idea {
  titulo: string;
  apoyos: Array<{ fuente: number; detalle: string }>;
}

export interface Resumen {
  respuesta: string;
  ideas: Idea[];
}

const RESPUESTA = /^#\s+(.+)$/;
const IDEA = /^##\s+(.+)$/;
const APOYO = /^[-*\s]*\[(\d+)\][\s:.-]*([^\s[].*)$/;

/** Sin negritas ni punto final, salvo el de una abreviatura como "p.m.". */
const limpiar = (linea: string) => linea.replaceAll("**", "").trim().replace(/(?<=[\p{L}\d]{3})\.$/u, "");

/** Las cifras de un texto, comparables: "1,000", "1000" y "03" dicen 1000, 1000 y 3. */
function cifras(texto: string): string[] {
  const sinMiles = texto.replace(/(\d)[.,](?=\d{3}(?!\d))/g, "$1");
  return (sinMiles.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => String(Number(n.replace(",", "."))));
}

/**
 * Deja pasar solo lo que se puede comprobar. Cada propuesta lleva el número de
 * una fuente que existe y no trae cifras que esa fuente no diga. La respuesta y
 * el título de una idea esperan a su primera propuesta: sin ella no salen.
 */
export async function* lineasComprobadas(trozos: AsyncIterable<string>, fuentes: string[]): AsyncGenerator<string> {
  const dichas = fuentes.map((f) => new Set(cifras(f)));
  let respuesta = "";
  let titulo = "";
  let hayIdea = false;

  function comprobar(cruda: string): string {
    const linea = limpiar(cruda);
    const idea = IDEA.exec(linea)?.[1];
    if (idea) {
      titulo = `## ${idea}\n`;
      hayIdea = true;
      return "";
    }
    const frase = RESPUESTA.exec(linea)?.[1];
    if (frase) {
      if (!hayIdea && cifras(frase).every((c) => dichas.some((d) => d.has(c)))) respuesta = `# ${frase}\n`;
      return "";
    }
    const [, numero, detalle] = APOYO.exec(linea) ?? [];
    const suyas = dichas[Number(numero) - 1];
    if (!hayIdea || !suyas || !cifras(detalle).every((c) => suyas.has(c))) return "";
    const salida = `${respuesta}${titulo}[${Number(numero)}] ${detalle}\n`;
    respuesta = titulo = "";
    return salida;
  }

  let pendiente = "";
  for await (const trozo of trozos) {
    const lineas = (pendiente + trozo).split("\n");
    pendiente = lineas.pop()!;
    for (const linea of lineas) {
      const salida = comprobar(linea);
      if (salida) yield salida;
    }
  }
  const ultima = comprobar(pendiente);
  if (ultima) yield ultima;
}

/** Lee lo que haya llegado hasta ahora; la línea a medias espera a estar completa. */
export function leerResumen(texto: string): Resumen {
  const resumen: Resumen = { respuesta: "", ideas: [] };
  for (const linea of texto.split("\n").slice(0, -1)) {
    const [, numero, detalle] = APOYO.exec(linea) ?? [];
    const titulo = IDEA.exec(linea)?.[1];
    if (titulo) resumen.ideas.push({ titulo, apoyos: [] });
    else if (detalle) resumen.ideas.at(-1)?.apoyos.push({ fuente: Number(numero), detalle });
    else resumen.respuesta ||= RESPUESTA.exec(linea)?.[1] ?? "";
  }
  return resumen;
}
