"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import {
  buildMunicipalComparisonUrl,
  MUNICIPAL_PRIORITIES,
  type MunicipalEntryOption,
  type MunicipalEntrySelection,
  type MunicipalPriority,
} from "@/lib/municipal-entry";

export interface MunicipalEntryProps {
  options: MunicipalEntryOption[];
  initialAmbito?: string;
  initialPriority?: MunicipalPriority;
  error?: string;
  resetHref?: string;
  autoFocus?: boolean;
  onSubmit?: (selection: MunicipalEntrySelection) => void;
}

export function MunicipalEntry({
  options,
  initialAmbito = "",
  initialPriority,
  error,
  resetHref,
  autoFocus = false,
  onSubmit,
}: MunicipalEntryProps) {
  const router = useRouter();
  const ambitoRef = useRef<HTMLSelectElement>(null);
  const [ambito, setAmbito] = useState(initialAmbito);
  const [prioridad, setPrioridad] = useState<MunicipalPriority | undefined>(
    initialPriority,
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const selected = options.find((option) => option.slug === ambito);
  const validAmbitos = new Set(options.map((option) => option.slug));

  useEffect(() => {
    if (error || autoFocus) ambitoRef.current?.focus();
  }, [autoFocus, error]);

  function handleAmbitoChange(nextAmbito: string) {
    setAmbito(nextAmbito);
    setValidationError(null);
  }

  function handleReset() {
    setAmbito("");
    setPrioridad(undefined);
    setValidationError(null);
    if (resetHref) {
      router.push(resetHref);
      return;
    }
    ambitoRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) {
      setValidationError("Selecciona una municipalidad para continuar.");
      ambitoRef.current?.focus();
      return;
    }
    const selection = { ambito, prioridad };
    startTransition(() => {
      if (onSubmit) {
        onSubmit(selection);
        return;
      }
      router.push(buildMunicipalComparisonUrl(selection, validAmbitos));
    });
  }

  if (options.length === 0) {
    return (
      <section className="contenedor py-10 sm:py-14">
        <h1 className="titular text-4xl sm:text-5xl">
          Encuentra y compara candidaturas de tu municipalidad
        </h1>
        <p className="mt-4 text-lg text-tinta-2">
          Aún no hay municipalidades disponibles para iniciar la comparación.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="municipal-entry-title" className="contenedor py-10 sm:py-14">
      <div className="mb-8">
        <h1 id="municipal-entry-title" className="titular text-4xl sm:text-5xl">
          Encuentra y compara candidaturas de tu municipalidad
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-tinta-2">
          Contrasta propuestas oficiales del JNE y noticias como contexto, sin calificar ni recomendar candidaturas.
        </p>
      </div>

      {error ? (
        <p role="alert" className="hoja mb-4 border-rojo p-4 font-semibold text-rojo-2">
          {error} Elige una opción disponible para continuar.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
          <div className="min-w-0">
            <label
              htmlFor="municipal-entry-ambito"
              className="mb-2 block font-bold"
            >
              1. Tu municipalidad
            </label>
            <select
              id="municipal-entry-ambito"
              ref={ambitoRef}
              value={ambito}
              onChange={(event) => handleAmbitoChange(event.target.value)}
              aria-describedby={validationError ? "municipal-entry-ambito-help municipal-entry-status" : "municipal-entry-ambito-help"}
              aria-invalid={validationError ? true : undefined}
              className="campo"
            >
              <option value="">Selecciona tu municipalidad</option>
              {options.map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.nombre} ({option.total > 0 ? `${option.total} candidatos` : "sin candidaturas"})
                </option>
              ))}
            </select>
            <p
              id="municipal-entry-ambito-help"
              className="mt-2 text-sm text-tinta-2"
            >
              {selected?.description ??
                "Solo compararemos candidaturas de la misma municipalidad."}
            </p>
          </div>

          <fieldset className="min-w-0">
            <legend className="font-bold">
              2. Prioridad del plan (opcional)
            </legend>
            <p className="mt-1 text-sm text-tinta-2">
              Puedes cambiarla o ver todas las dimensiones; no guardamos tu elección.
            </p>
            <div className="mt-3 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-linea bg-hoja px-3 py-2.5 font-medium has-[:checked]:border-tinta has-[:checked]:bg-cedula">
                <input
                  type="radio"
                  name="prioridad"
                  checked={prioridad === undefined}
                  onChange={() => setPrioridad(undefined)}
                  className="size-5 shrink-0 accent-tinta"
                />
                Todas
              </label>
              {MUNICIPAL_PRIORITIES.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-linea bg-hoja px-3 py-2.5 font-medium has-[:checked]:border-tinta has-[:checked]:bg-cedula"
                >
                  <input
                    type="radio"
                    name="prioridad"
                    value={option.value}
                    checked={prioridad === option.value}
                    onChange={() => setPrioridad(option.value)}
                    className="size-5 shrink-0 accent-tinta"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={isPending}
            className="boton"
          >
            {isPending ? "Abriendo comparación…" : "Ver y comparar candidaturas"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={!ambito && !prioridad}
            className="boton-2"
          >
            Limpiar selección
          </button>
        </div>
        <p id="municipal-entry-status" aria-live="polite" className="mt-3 min-h-6 font-semibold text-rojo-2">
          {validationError ?? (isPending ? "Cargando la municipalidad seleccionada." : "")}
        </p>
      </form>
    </section>
  );
}
