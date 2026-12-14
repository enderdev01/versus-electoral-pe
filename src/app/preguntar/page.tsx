import type { Metadata } from "next";
import { Suspense } from "react";
import { Preguntar } from "@/components/Preguntar";
import { autoridades } from "@/lib/autoridades";
import { SITE_URL } from "@/lib/site";

// Los datos viajan con el despliegue: no cambian solos.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Pregunta a los planes de gobierno de Lima",
  description:
    "Busca con tus palabras en 7,020 propuestas oficiales de las elecciones municipales 2026. La IA las resume y cita cada fuente.",
  alternates: { canonical: `${SITE_URL}/preguntar` },
};

export default function PreguntarPage() {
  const lugares = [...autoridades().values()].map((a) => ({ slug: a.ambito, lugar: a.lugar, conPlan: a.plan !== null }));
  return (
    <div className="contenedor max-w-4xl py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Pregúntale a los planes</h1>
      <p className="mt-4 max-w-2xl text-lg text-tinta-2">
        Escribe un tema como lo dirías en la calle. Buscamos en las 7,020 propuestas que los candidatos a alcalde registraron en el JNE.
      </p>
      <Suspense>
        <Preguntar lugares={lugares} />
      </Suspense>
    </div>
  );
}
