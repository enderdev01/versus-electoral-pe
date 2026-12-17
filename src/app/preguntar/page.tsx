import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoPreguntar } from "@/components/DemoPreguntar";
import { Preguntar } from "@/components/Preguntar";
import { autoridades } from "@/lib/autoridades";
import { buscarPropuestas, urlIndice } from "@/lib/buscar-propuestas";
import { hayIA } from "@/lib/resumen-ia";
import { SITE_URL } from "@/lib/site";

// Los datos viajan con el despliegue: no cambian solos.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Pregunta a los planes de gobierno de Lima",
  description:
    "Busca con tus palabras en 7,020 propuestas oficiales de las elecciones municipales 2026. La IA las resume y cita cada fuente.",
  alternates: { canonical: `${SITE_URL}/preguntar` },
};

const EJEMPLOS = ["recojo de basura", "cámaras de seguridad", "parques para niños", "apoyo al deporte", "ciclovías seguras"];

/** Cada día empieza con otra búsqueda en otro distrito, para que la demostración no muestre siempre a las mismas personas. */
async function ejemplosDelDia(ambitos: string[]) {
  const dia = Math.floor(Date.now() / 86_400_000);
  return EJEMPLOS.map((_, n) => {
    const pregunta = EJEMPLOS[(dia + n) % EJEMPLOS.length];
    for (let i = 0; i < ambitos.length; i++) {
      const hallazgo = buscarPropuestas(pregunta, { ambito: ambitos[(dia + n * 7 + i) % ambitos.length], limite: 3 });
      if (hallazgo.fuentes.length === 3) return { pregunta, ...hallazgo };
    }
    return { pregunta, ...buscarPropuestas(pregunta, { limite: 3 }) };
  });
}

export default async function PreguntarPage() {
  const lugares = [...autoridades().values()].map((a) => ({ slug: a.ambito, lugar: a.lugar, conPlan: a.plan !== null }));
  const ejemplos = await ejemplosDelDia(lugares.map((l) => l.slug));
  return (
    <div className="contenedor py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Pregúntale a los planes</h1>
      <p className="mt-3 max-w-2xl text-lg text-tinta-2">
        Escribe un tema como lo dirías en la calle. Buscamos en las 7,020 propuestas que los candidatos a alcalde registraron en el JNE.
      </p>
      <Suspense fallback={<FormularioEnEspera />}>
        <Preguntar lugares={lugares} urlIndice={urlIndice()} conIA={hayIA()}>
          <section aria-labelledby="como-responde" className="mt-4">
            <DemoPreguntar titulo={<h2 id="como-responde" className="titular text-2xl">Así te responde</h2>} ejemplos={ejemplos} />
          </section>
        </Preguntar>
      </Suspense>
    </div>
  );
}

/** El mismo formulario en el HTML inicial: ocupa su lugar y funciona aunque el código no haya llegado. */
function FormularioEnEspera() {
  return (
    <form action="/preguntar" className="mt-7">
      <label htmlFor="pregunta-en-espera" className="mb-2 block font-bold">¿Qué quieres saber?</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="pregunta-en-espera" name="q" type="search" required minLength={3} placeholder="Ejemplo: limpieza en el Rímac" className="campo" />
        <button type="submit" className="boton shrink-0">Preguntar</button>
      </div>
    </form>
  );
}
