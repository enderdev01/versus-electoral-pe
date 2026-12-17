import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { MunicipalEntry } from "@/components/MunicipalEntry";
import { VersusMunicipal } from "@/components/VersusMunicipal";
import { candidatosPorAmbito, obtenerOpcionesMunicipales } from "@/lib/municipales";
import { parseMunicipalComparisonQuery } from "@/lib/municipal-entry";

export const metadata: Metadata = {
  title: "Compara candidaturas municipales",
  description:
    "Elige una municipalidad para contrastar candidaturas, propuestas oficiales del JNE y noticias como contexto.",
  alternates: {
    canonical: `${SITE_URL}/alcaldes/versus`,
    languages: {
      "x-default": `${SITE_URL}/alcaldes/versus`,
      es: `${SITE_URL}/alcaldes/versus`,
    },
  },
  openGraph: {
    title: `Comparación municipal | ${SITE_NAME}`,
    description: "Contrasta candidaturas y propuestas oficiales de una municipalidad.",
    url: `${SITE_URL}/alcaldes/versus`,
  },
};

type SearchParams = Promise<{
  ambito?: string | string[];
  prioridad?: string | string[];
  candidato?: string | string[];
}>;

export default async function AlcaldesVersusPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const options = obtenerOpcionesMunicipales();
  const query = parseMunicipalComparisonQuery(
    await searchParams,
    new Set(options.map((option) => option.slug)),
  );

  if (query.status !== "valid") {
    return (
      <MunicipalEntry
        autoFocus={query.status === "invalid"}
        error={query.status === "invalid" ? query.message : undefined}
        options={options}
        resetHref="/alcaldes/versus"
      />
    );
  }

  const option = options.find((item) => item.slug === query.ambito);
  if (!option) {
    // Defensive: keep the public route recoverable if the source catalog changes.
    return (
      <MunicipalEntry error="La municipalidad indicada ya no está disponible." options={options} resetHref="/alcaldes/versus" />
    );
  }

  const roster = candidatosPorAmbito(query.ambito);
  // Only preselect a candidate who actually runs in this municipality.
  const initialLeft = roster.some((candidate) => candidate.slug === query.candidato)
    ? query.candidato
    : undefined;

  return (
    <VersusMunicipal
      key={query.ambito}
      ambito={query.ambito}
      municipalityName={option.nombre}
      rosterSlugs={roster.map((candidate) => candidate.slug)}
      initialLeft={initialLeft}
      options={options}
      priority={query.prioridad}
      notice={query.notice}
    />
  );
}
