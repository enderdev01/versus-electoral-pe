"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { guardarMiDistrito, useMiDistrito, useParametro } from "@/lib/mi-distrito";
import { CandidatoAvatar } from "./CandidatoAvatar";
import { Casilla } from "./Casilla";

export interface CedulaPortada {
  slug: string;
  lugar: string;
  nombre: string;
  partido: string;
  estado: string;
  /** null si la autoridad no tiene foto en el archivo. */
  foto: string | null;
  vacante: boolean;
  /** Tres promesas de muestra; vacío si el JNE no tenía el plan en nuestro corte. */
  promesas: string[];
  total: number;
}

/**
 * Entrada de la portada: se elige un distrito y la cédula de al lado cambia en
 * el acto. El distrito recordado, o el de un enlace antiguo /?distrito=, entra solo.
 */
export function PortadaDistrito({
  cedulas,
  inicial,
  children,
}: {
  cedulas: CedulaPortada[];
  inicial: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [elegido, setElegido] = useState<string | null>(null);
  const enlazado = useParametro("distrito");
  const guardado = useMiDistrito();

  const existe = (slug: string | null) => cedulas.some((c) => c.slug === slug);
  const propio = [elegido, enlazado, guardado].find(existe) ?? null;
  const cedula = cedulas.find((c) => c.slug === (propio ?? inicial)) ?? cedulas[0];

  function abrir(event: FormEvent) {
    event.preventDefault();
    guardarMiDistrito(cedula.slug);
    router.push(`/distrito/${cedula.slug}`);
  }

  return (
    <div className="contenedor grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
      <div>
        {children}
        <form onSubmit={abrir} className="mt-7 max-w-lg">
          <label htmlFor="portada-distrito" className="mb-2 block font-bold">
            ¿En qué distrito votas?
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              id="portada-distrito"
              className="campo"
              value={cedula.slug}
              onChange={(event) => setElegido(event.target.value)}
            >
              {cedulas.map((c) => (
                <option key={c.slug} value={c.slug}>{c.lugar}</option>
              ))}
            </select>
            <button type="submit" className="boton shrink-0">Ver sus promesas</button>
          </div>
        </form>
      </div>

      <article aria-live="polite" className="overflow-hidden rounded-xl border-2 border-tinta bg-hoja">
        <header className="flex items-center gap-4 border-b-2 border-tinta bg-cedula p-4 sm:p-5">
          {cedula.vacante ? (
            <Casilla className="size-[76px]" />
          ) : (
            <CandidatoAvatar key={cedula.slug} slug={cedula.foto ?? ""} nombre={cedula.nombre} size={76} />
          )}
          <div className="min-w-0">
            <h2 className="titular text-2xl">{cedula.lugar}</h2>
            <p className="mt-1 font-semibold leading-snug">{cedula.nombre}</p>
            <p className="text-sm text-tinta-2">{cedula.partido}</p>
          </div>
        </header>
        {cedula.promesas.length > 0 ? (
          <ul>
            {cedula.promesas.map((promesa) => (
              <li key={promesa} className="flex min-h-20 items-center justify-between gap-4 border-b border-tinta px-4 py-3 sm:px-5">
                <span className="line-clamp-3 leading-snug">{promesa}</span>
                <Casilla className="size-11" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-b border-tinta px-4 py-6 sm:px-5">{cedula.estado}. Su plan de gobierno no estaba en el registro del JNE que consultamos.</p>
        )}
        <p className="px-4 py-4 sm:px-5">
          <Link prefetch={false} href={`/distrito/${cedula.slug}`} className="enlace inline-flex min-h-11 items-center">
            {cedula.total > 0 ? `Ver las ${cedula.total} promesas de ${cedula.lugar}` : `Ver el resultado de ${cedula.lugar}`}
          </Link>
        </p>
      </article>
    </div>
  );
}
