import { normalize } from "./normalize";

/** Limpieza del texto que mandan los medios, para que una noticia se entienda sin abrirla. */

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** Quita CDATA, etiquetas y entidades, y deja un solo espacio entre palabras. */
export function aTexto(crudo: string): string {
  return crudo
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (todo, dec, hex, nombre) => {
      if (dec || hex) {
        const punto = dec ? Number(dec) : parseInt(hex, 16);
        return punto > 0 && punto <= 0x10ffff ? String.fromCodePoint(punto) : "";
      }
      return ENTIDADES[nombre.toLowerCase()] ?? todo;
    })
    .replace(/\s+/g, " ")
    .trim();
}

/** El buscador de noticias agregaba " - La República" al titular; el medio ya se muestra aparte. */
export function titularSinMedio(titulo: string, fuente: string): string {
  const limpio = aTexto(titulo);
  const sufijo = limpio.match(/ [-|] ([^-|]{1,40})$/);
  if (!sufijo) return limpio;
  const [a, b] = [normalize(sufijo[1]), normalize(fuente)];
  return a.startsWith(b) || b.startsWith(a) ? limpio.slice(0, sufijo.index) : limpio;
}

const FRASE_LARGA = 400;
const BAJADA = 360;

/**
 * Lo que la nota cuenta además del titular, en frases completas: la primera
 * siempre, y las siguientes mientras quepan. Null si no agrega nada.
 */
export function bajadaDe(crudo: string, titulo: string): string | null {
  // Dos pasadas: hay canales que mandan las etiquetas HTML escapadas como texto.
  const texto = aTexto(aTexto(crudo));
  const inicio = normalize(titulo).slice(0, 60);
  if (texto.length < 25 || normalize(texto).startsWith(inicio) || /^sin descripci[oó]n/i.test(texto)) return null;

  // Un punto tras "Dr." o "S." no termina la frase.
  const frases = texto.split(/(?<=[.!?…]["”»)]?)(?<!(?:^|[\s(])\p{Lu}\p{L}{0,2}\.)\s+(?=[¿¡"“«(]*[\p{Lu}\d])/u);
  let bajada = frases[0];
  if (bajada.length > FRASE_LARGA) return null;
  for (const frase of frases.slice(1)) {
    // La última puede venir cortada por el propio medio.
    if (/(?:\.\.\.|…)$/.test(frase) || bajada.length + frase.length >= BAJADA) break;
    bajada += ` ${frase}`;
  }
  return bajada;
}
