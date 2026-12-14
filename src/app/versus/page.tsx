import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { VersusSelector } from "@/components/VersusSelector";

export const metadata: Metadata = {
  title: "Compara candidatos presidenciales 2026",
  description:
    "Elige dos candidatos presidenciales del Perú 2026 y compara lado a lado lo que publicó la prensa sobre sus sentencias, acusaciones e investigaciones.",
  alternates: {
    canonical: `${SITE_URL}/versus`,
    languages: {
      "x-default": `${SITE_URL}/versus`,
      es: `${SITE_URL}/versus`,
    },
  },
  openGraph: {
    title: `Compara candidatos presidenciales 2026 | ${SITE_NAME}`,
    description:
      "Elige dos candidatos presidenciales del Perú 2026 y compara lado a lado lo que publicó la prensa.",
    url: `${SITE_URL}/versus`,
  },
};

export default function VersusPage() {
  return <VersusSelector />;
}
