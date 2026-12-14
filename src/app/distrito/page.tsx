import type { Metadata } from "next";
import Link from "next/link";
import { MiDistritoGuardado } from "@/components/MiDistritoGuardado";
import { autoridades } from "@/lib/autoridades";
import { PERIODO } from "@/lib/periodo";
import { SITE_URL } from "@/lib/site";

// Los datos viajan con el despliegue: no cambian solos.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Alcaldes de Lima ${PERIODO.texto}, distrito por distrito`,
  description:
    "Quién gobernará Lima Metropolitana y cada uno de sus 42 distritos desde enero de 2027, y qué prometió en su plan oficial.",
  alternates: { canonical: `${SITE_URL}/distrito` },
};

export default function DistritosPage() {
  const lista = [...autoridades().values()];
  return (
    <div className="contenedor py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Elige tu distrito</h1>
      <p className="mt-4 max-w-2xl text-lg text-tinta-2">
        Estas son las personas que encabezan cada alcaldía para el periodo {PERIODO.texto}. Entra a la tuya para ver sus promesas.
      </p>
      <MiDistritoGuardado opciones={lista.map((a) => ({ slug: a.ambito, lugar: a.lugar }))} />
      <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((a) => (
          <li key={a.ambito} className="border-t border-linea">
            <Link prefetch={false} href={`/distrito/${a.ambito}`} className="group block py-3.5">
              <span className="text-lg font-bold underline-offset-4 group-hover:underline">{a.lugar}</span>
              <span className="mt-0.5 block text-tinta-2">{a.nombre}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-2xl text-tinta-2">
        El Cercado no elige alcalde distrital: lo gobierna{" "}
        <Link prefetch={false} href="/distrito/lima-metropolitana" className="enlace">Lima Metropolitana</Link>.
      </p>
    </div>
  );
}
