"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MunicipalComparison } from "./MunicipalComparison";
import { MunicipalEntry } from "./MunicipalEntry";
import type { MunicipalEntryOption, MunicipalPriority } from "@/lib/municipal-entry";

export interface VersusMunicipalProps {
  ambito: string;
  municipalityName: string;
  rosterSlugs: string[];
  options: MunicipalEntryOption[];
  priority?: MunicipalPriority;
  notice?: string;
  /** Candidate preselected on the left, e.g. when arriving from a profile. */
  initialLeft?: string;
}

/**
 * Keeps the municipal flow independent from the presidential VersusSelector.
 * The server has already validated the URL selection before this client boundary.
 */
export function VersusMunicipal({
  ambito,
  municipalityName,
  rosterSlugs,
  options,
  priority,
  notice,
  initialLeft,
}: VersusMunicipalProps) {
  const router = useRouter();
  const [isChangingSelection, setIsChangingSelection] = useState(false);
  const [normalizationNotice] = useState(notice);

  useEffect(() => {
    if (!notice) return;
    const params = new URLSearchParams({ ambito });
    if (priority) params.set("prioridad", priority);
    if (initialLeft) params.set("candidato", initialLeft);
    router.replace(`/alcaldes/versus?${params.toString()}`);
  }, [ambito, initialLeft, notice, priority, router]);

  if (isChangingSelection) {
    return (
      <MunicipalEntry
        autoFocus
        initialAmbito={ambito}
        initialPriority={priority}
        options={options}
        resetHref="/alcaldes/versus"
      />
    );
  }

  return (
    <>
      <section className="border-b border-linea bg-hoja py-4">
        <div className="contenedor flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-bold">Municipalidad seleccionada: {municipalityName}</p>
            {normalizationNotice ? <p role="status" className="mt-1 text-tinta-2">{normalizationNotice}</p> : null}
          </div>
          <button
            type="button"
            onClick={() => setIsChangingSelection(true)}
            className="boton-2 shrink-0"
          >
            Cambiar municipalidad
          </button>
        </div>
      </section>
      <MunicipalComparison
        key={ambito}
        ambito={ambito}
        rosterSlugs={rosterSlugs}
        municipalityName={municipalityName}
        priority={priority}
        initialLeft={initialLeft}
      />
    </>
  );
}
