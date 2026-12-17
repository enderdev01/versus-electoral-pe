"use client";

import Link from "next/link";
import { useState } from "react";
import { ResultRows } from "@/components/ExitPollResults";
import type { ConteoOficialView } from "@/lib/conteo-oficial";
import { useMiDistrito } from "@/lib/mi-distrito";

const numero = (n: number) => n.toLocaleString("es-PE");

/** Conteo final de la ONPE por alcaldía, tal como viaja en el despliegue. */
export function OfficialCount({ conteo }: { conteo: ConteoOficialView }) {
  const [elegido, setElegido] = useState<string | null>(null);
  const guardado = useMiDistrito();
  const slug = elegido ?? guardado;
  const ambito = conteo.ambitos.find((a) => a.slug === slug) ?? conteo.ambitos[0];

  return (
    <div className="hoja p-4 sm:p-6">
      <label htmlFor="conteo-ambito" className="mb-2 block font-bold">Alcaldía</label>
      <select id="conteo-ambito" value={ambito.slug} onChange={(e) => setElegido(e.target.value)} className="campo max-w-md">
        {conteo.ambitos.map((a) => (
          <option key={a.slug} value={a.slug}>
            {a.nombre}
            {a.actasPct === null ? " (pendiente)" : ""}
          </option>
        ))}
      </select>

      {ambito.proclamacion && (
        <div className="mt-5 rounded-lg bg-cedula p-4">
          <p>
            {ambito.proclamacion.titulo}: <strong>{ambito.proclamacion.nombre}</strong>
          </p>
          <p className="mt-1.5 text-tinta-2">
            {ambito.proclamacion.nota}{" "}
            <a href={ambito.proclamacion.url} target="_blank" rel="noopener noreferrer" className="enlace text-tinta">Ver la fuente</a>
          </p>
        </div>
      )}

      {ambito.filas.length > 0 ? (
        <ResultRows filas={ambito.filas} />
      ) : (
        <p className="mt-5 text-tinta-2">La ONPE todavía no publica votos de {ambito.nombre}.</p>
      )}

      <p className="mt-2 border-t border-linea pt-4 text-sm text-tinta-2">
        {ambito.actasPct !== null && `${ambito.actasPct}% de actas contadas`}
        {ambito.votosValidos !== null && `, ${numero(ambito.votosValidos)} votos válidos`}. Votos por lista, con el nombre de la
        persona o del partido que publicó la ONPE. Fuente:{" "}
        <a href="https://resultadoelectoral.onpe.gob.pe" target="_blank" rel="noopener noreferrer" className="enlace text-tinta">ONPE</a>.
      </p>
      <p className="mt-3">
        <Link prefetch={false} href={`/distrito/${ambito.slug}`} className="enlace inline-flex min-h-11 items-center">
          Ver qué prometió la lista ganadora
        </Link>
      </p>
    </div>
  );
}
