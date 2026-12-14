import type { Metadata } from "next";
import Link from "next/link";
import { GUIAS } from "@/lib/guias";
import { SITE_URL } from "@/lib/site";

// Las guías viajan con el despliegue: no cambian solas.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Guías para vigilar a tu municipalidad",
  description:
    "Cómo pedir información, cómo funciona la revocatoria, por qué el más votado no siempre asume y qué hacen el JNE, la ONPE y Reniec.",
  alternates: { canonical: `${SITE_URL}/guias` },
};

export default function GuiasPage() {
  return (
    <div className="contenedor py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Guías</h1>
      <p className="mt-4 max-w-2xl text-lg text-tinta-2">Lo que puedes hacer después de votar, explicado en dos minutos y con su fuente legal.</p>
      <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
        {GUIAS.map((g) => (
          <li key={g.slug} className="border-t border-linea">
            <Link prefetch={false} href={`/guias/${g.slug}`} className="group block py-6">
              <h2 className="titular text-2xl underline-offset-4 group-hover:underline">{g.titulo}</h2>
              <p className="mt-2 max-w-2xl text-tinta-2">{g.resumen}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
