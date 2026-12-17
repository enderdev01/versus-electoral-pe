import type { MetadataRoute } from "next";
import { autoridades } from "@/lib/autoridades";
import { prisma } from "@/lib/db";
import { GUIAS } from "@/lib/guias";
import { DISTRITOS_LIMA } from "@/lib/municipales";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

type Frecuencia = MetadataRoute.Sitemap[number]["changeFrequency"];

const FIJAS: Array<[ruta: string, frecuencia: Frecuencia, prioridad: number]> = [
  ["", "hourly", 1],
  ["/distrito", "weekly", 0.9],
  ["/noticias", "hourly", 0.9],
  ["/preguntar", "monthly", 0.8],
  ["/a-ciegas", "monthly", 0.8],
  ["/elecciones", "weekly", 0.8],
  ["/guias", "monthly", 0.7],
  ["/alcaldes", "monthly", 0.7],
  ["/candidato", "monthly", 0.7],
  ["/versus", "monthly", 0.6],
  ["/alcaldes/versus", "monthly", 0.6],
  ["/apoyanos", "monthly", 0.4],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    ...FIJAS.map(([ruta, changeFrequency, priority]) => ({ url: `${SITE_URL}${ruta}`, changeFrequency, priority })),
    ...[...autoridades().keys()].map((slug) => ({
      url: `${SITE_URL}/distrito/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...GUIAS.map((g) => ({
      url: `${SITE_URL}/guias/${g.slug}`,
      lastModified: g.revisada,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...DISTRITOS_LIMA.map((d) => ({
      url: `${SITE_URL}/alcaldes/distrito/${d.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];

  try {
    const candidatos = await prisma.candidato.findMany({
      select: { slug: true, updatedAt: true, eleccion: true },
    });

    for (const c of candidatos) {
      const base = c.eleccion === "municipal-2026" ? "/alcaldes" : "/candidato";
      entries.push({
        url: `${SITE_URL}${base}/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  } catch {
    // DB not ready
  }

  return entries;
}
