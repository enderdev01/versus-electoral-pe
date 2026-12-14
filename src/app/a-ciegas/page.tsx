import type { Metadata } from "next";
import { VersusACiegas } from "@/components/VersusACiegas";
import { autoridades } from "@/lib/autoridades";
import { SITE_URL } from "@/lib/site";

// Los datos viajan con el despliegue: no cambian solos.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Versus a ciegas: elige propuestas sin saber de quién son",
  description:
    "Cinco rondas con propuestas reales de candidatos a alcalde de Lima. Marca la que prefieres y al final descubre de quién era cada una.",
  alternates: { canonical: `${SITE_URL}/a-ciegas` },
};

export default function ACiegasPage() {
  return <VersusACiegas lugares={[...autoridades().values()].map((a) => ({ slug: a.ambito, lugar: a.lugar }))} />;
}
