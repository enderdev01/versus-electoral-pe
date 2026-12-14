import { normalize } from "./normalize";

/**
 * Titulares del día desde los canales RSS públicos de los medios. No hay tarea
 * programada ni base de datos: /noticias y la portada los piden al regenerarse.
 * Solo se guarda titular, medio, hora y enlace; la nota se lee en su medio.
 */

export interface Titular {
  titulo: string;
  url: string;
  medio: string;
  publicado: number;
  tema: Tema;
}

export const TEMAS = {
  municipios: "Municipios",
  elecciones: "Elecciones",
  congreso: "Congreso",
  gobierno: "Gobierno",
  justicia: "Justicia",
  politica: "Política",
} as const;

export type Tema = keyof typeof TEMAS;

interface Canal {
  medio: string;
  dominio: string;
  rss: string;
  /** El canal mezcla otros temas: solo entran las notas sobre municipios. */
  soloMunicipios?: boolean;
}

const CANALES: Canal[] = [
  {
    medio: "El Comercio",
    dominio: "elcomercio.pe",
    rss: "https://elcomercio.pe/arc/outboundfeeds/rss/category/politica/?outputType=xml",
  },
  {
    medio: "El Comercio",
    dominio: "elcomercio.pe",
    rss: "https://elcomercio.pe/arc/outboundfeeds/rss/category/lima/?outputType=xml",
    soloMunicipios: true,
  },
  {
    medio: "Correo",
    dominio: "diariocorreo.pe",
    rss: "https://diariocorreo.pe/arc/outboundfeeds/rss/category/politica/?outputType=xml",
  },
  { medio: "La República", dominio: "larepublica.pe", rss: "https://larepublica.pe/rss/politica.xml" },
  { medio: "Perú21", dominio: "peru21.pe", rss: "https://peru21.pe/rss/politica/" },
];

const ANTIGUEDAD_MAX_MS = 5 * 24 * 60 * 60 * 1000;
const ESPERA_MS = 8_000;
const MAXIMO = 60;

// En orden: gana el primer tema que aparece.
const PALABRAS_TEMA: Array<[Tema, RegExp]> = [
  ["municipios", /\b(alcald\w*|municipal\w*|municipio\w*|regidor\w*|serenazgo|burgomaestre|jeanette alonzo|reggiardo)\b/],
  ["elecciones", /\b(jne|onpe|reniec|jee|eleccion\w*|electoral\w*|revocatoria|votacion|credencial\w*|segunda vuelta)\b/],
  ["congreso", /\b(congres\w*|senado\w*|senador\w*|diputad\w*|pleno|bancada\w*|parlament\w*|interpel\w*|censura)\b/],
  ["justicia", /\b(fiscal\w*|juez\w*|jueza|judicial\w*|prision|sentenci\w*|condena\w*|allana\w*|denunci\w*|tribunal|corrupcion)\b/],
  ["gobierno", /\b(president[ae]|ministr\w*|ejecutivo|gabinete|premier|fujimori|canciller|decreto)\b/],
];

export function temaDe(titulo: string): Tema {
  const t = normalize(titulo);
  return PALABRAS_TEMA.find(([, patron]) => patron.test(t))?.[0] ?? "politica";
}

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function aTexto(crudo: string): string {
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

function etiqueta(item: string, nombre: string): string {
  return aTexto(item.match(new RegExp(`<${nombre}[^>]*>([\\s\\S]*?)</${nombre}>`))?.[1] ?? "");
}

/** Solo enlaces https del propio medio: un canal alterado no puede mandar a otro sitio. */
function enlaceDelMedio(crudo: string, dominio: string): string | null {
  try {
    const url = new URL(crudo);
    url.protocol = "https:";
    return url.hostname === dominio || url.hostname.endsWith(`.${dominio}`) ? url.href : null;
  } catch {
    return null;
  }
}

export function leerCanal(xml: string, canal: Pick<Canal, "medio" | "dominio" | "soloMunicipios">): Titular[] {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const titulo = etiqueta(item, "title");
    const url = enlaceDelMedio(etiqueta(item, "link"), canal.dominio);
    const anunciado = Date.parse(etiqueta(item, "pubDate"));
    if (!titulo || !url || Number.isNaN(anunciado)) return [];
    // Algún canal vuelve a fechar hoy notas viejas: si el enlace lleva su fecha, manda esa.
    const enEnlace = url.match(/\/(20\d{2})\/(\d{2})\/(\d{2})\//);
    const finDelDia = enEnlace ? Date.parse(`${enEnlace.slice(1).join("-")}T23:59:59-05:00`) : Infinity;
    const publicado = Math.min(anunciado, finDelDia || anunciado);
    const tema = temaDe(titulo);
    if (canal.soloMunicipios && tema !== "municipios") return [];
    return [{ titulo, url, medio: canal.medio, publicado, tema }];
  });
}

/** Recientes primero, sin repetir nota ni titular y sin lo que ya es viejo. */
export function ordenarTitulares(titulares: Titular[], ahora: number): Titular[] {
  const vistos = new Set<string>();
  return titulares
    .filter((t) => t.publicado <= ahora && ahora - t.publicado <= ANTIGUEDAD_MAX_MS)
    .sort((a, b) => b.publicado - a.publicado)
    .filter((t) => {
      const clave = normalize(t.titulo);
      if (vistos.has(clave) || vistos.has(t.url)) return false;
      vistos.add(clave).add(t.url);
      return true;
    })
    .slice(0, MAXIMO);
}

/** Un medio caído no tumba la página: aporta cero titulares hasta la siguiente regeneración. */
export async function obtenerTitulares(): Promise<Titular[]> {
  const porCanal = await Promise.all(
    CANALES.map(async (canal) => {
      try {
        const respuesta = await fetch(canal.rss, {
          headers: { "User-Agent": "VersusElectoral/1.0 (+https://www.versuselectoral.com)" },
          signal: AbortSignal.timeout(ESPERA_MS),
          // isr-budget-ok: lo comparten la portada y /noticias; cinco canales por hora.
          next: { revalidate: 3600 },
        });
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        return leerCanal(await respuesta.text(), canal);
      } catch (error) {
        console.error(`[titulares] ${canal.rss}: ${error instanceof Error ? error.message : error}`);
        return [];
      }
    })
  );
  return ordenarTitulares(porCanal.flat(), Date.now());
}
