"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EsqueletoComparacion, EsqueletoSelectores } from "./Esqueletos";
import { GravedadBadge } from "./GravedadBadge";
import { CandidatoAvatar } from "./CandidatoAvatar";
import { NoticiaLink } from "./SmartlinkLink";
import { GRAVEDAD, type GravedadKey } from "@/lib/candidatos";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import { fechaArchivo } from "@/lib/fecha";
import {
  acceptComparison,
  shouldApplyComparisonResult,
  type ComparisonPair,
} from "@/lib/comparison-flow";

interface CandidatoAPI {
  id: number;
  nombre: string;
  partido: string;
  slug: string;
  totalNoticias: number;
  peorGravedad: string;
  gravedadCounts: Record<string, number>;
}

interface NoticiaAPI {
  id: number;
  titulo: string;
  url: string;
  fuente: string;
  gravedad: string;
  fechaNoticia: string | null;
}

type Resultado = { left: NoticiaAPI[]; right: NoticiaAPI[] };

// De la más grave a la más leve; es también el orden de las filas de la tabla.
const ORDEN = Object.keys(GRAVEDAD) as GravedadKey[];

async function cargarNoticias(slug: string): Promise<NoticiaAPI[]> {
  const res = await fetch(`/api/noticias?candidato=${encodeURIComponent(slug)}&limit=50`);
  if (!res.ok) throw new Error("noticias");
  const data = await res.json();
  const lista: NoticiaAPI[] = Array.isArray(data.noticias) ? data.noticias : [];
  return lista
    .sort((a, b) => ORDEN.indexOf(a.gravedad as GravedadKey) - ORDEN.indexOf(b.gravedad as GravedadKey))
    .slice(0, 5);
}

function Selector({
  id,
  etiqueta,
  value,
  onChange,
  lista,
  deshabilitado,
}: {
  id: string;
  etiqueta: string;
  value: string;
  onChange: (slug: string) => void;
  lista: CandidatoAPI[];
  deshabilitado: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-bold">
        {etiqueta}
      </label>
      <select id={id} className="campo" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Elige una persona</option>
        {lista.map((c) => (
          <option key={c.slug} value={c.slug} disabled={c.slug === deshabilitado}>
            {c.nombre} ({c.partido})
          </option>
        ))}
      </select>
    </div>
  );
}

function Noticias({ candidato, noticias }: { candidato: CandidatoAPI; noticias: NoticiaAPI[] }) {
  return (
    <section>
      <h2 className="titular text-2xl sm:text-3xl">Noticias sobre {candidato.nombre}</h2>
      {noticias.length === 0 ? (
        <p className="mt-4 text-tinta-2">No hay noticias para mostrar.</p>
      ) : (
        <ul className="hoja mt-4 divide-y divide-linea">
          {noticias.map((n) => (
            <li key={n.id} className="p-4">
              <GravedadBadge gravedad={n.gravedad} />
              <NoticiaLink href={n.url} className="enlace mt-1 block break-words">{n.titulo}</NoticiaLink>
              <p className="mt-1 text-sm text-tinta-2">
                {[n.fuente, fechaArchivo(n.fechaNoticia)].filter(Boolean).join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function VersusSelector() {
  const [candidatos, setCandidatos] = useState<CandidatoAPI[]>([]);
  const [estadoLista, setEstadoLista] = useState<"cargando" | "error" | "listo">("cargando");
  const [recarga, setRecarga] = useState(0);
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [estado, setEstado] = useState<"reposo" | "cargando" | "error">("reposo");
  const intentoRef = useRef(0);
  const aceptadoRef = useRef<ComparisonPair | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLeft(p.get("a") ?? "");
    setRight(p.get("b") ?? "");
  }, []);

  useEffect(() => {
    let vigente = true;
    fetch("/api/candidatos?eleccion=presidencial-2026")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("candidatos"))))
      .then((data) => {
        if (!vigente) return;
        setCandidatos(Array.isArray(data) ? data : []);
        setEstadoLista("listo");
      })
      .catch(() => vigente && setEstadoLista("error"));
    return () => {
      vigente = false;
    };
  }, [recarga]);

  const leftData = candidatos.find((c) => c.slug === left);
  const rightData = candidatos.find((c) => c.slug === right);

  const comparar = useCallback(async (l: string, r: string) => {
    const aceptada = acceptComparison(aceptadoRef.current, l, r);
    if (!aceptada.shouldStart) return;
    aceptadoRef.current = aceptada.pair;
    const intento = ++intentoRef.current;
    trackEvent(ANALYTICS_EVENTS.comparisonStarted);
    setResultado(null);
    setEstado("cargando");
    try {
      const [a, b] = await Promise.all([cargarNoticias(l), cargarNoticias(r)]);
      if (!shouldApplyComparisonResult(intento, intentoRef.current)) return;
      setResultado({ left: a, right: b });
      setEstado("reposo");
    } catch {
      if (!shouldApplyComparisonResult(intento, intentoRef.current)) return;
      setEstado("error");
    }
  }, []);

  // Una vez por resultado mostrado.
  useEffect(() => {
    if (resultado) trackEvent(ANALYTICS_EVENTS.comparisonCompleted);
  }, [resultado]);

  // Compara sola al tener dos personas válidas, sea por el selector o por la URL.
  useEffect(() => {
    if (leftData && rightData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void comparar(left, right);
    }
  }, [leftData, rightData, left, right, comparar]);

  /** Cambia la pareja y la deja en la URL, para poder compartir la comparación. */
  function elegir(a: string, b: string) {
    setLeft(a);
    setRight(b);
    const p = new URLSearchParams();
    if (a) p.set("a", a);
    if (b) p.set("b", b);
    window.history.replaceState(null, "", p.size > 0 ? `?${p}` : window.location.pathname);
  }

  function reintentar() {
    aceptadoRef.current = null;
    void comparar(left, right);
  }

  const columnas = [
    { data: leftData, noticias: resultado?.left ?? [] },
    { data: rightData, noticias: resultado?.right ?? [] },
  ];

  return (
    <div className="contenedor py-10 sm:py-14">
      <h1 className="titular text-4xl sm:text-5xl">Compara dos candidatos presidenciales</h1>
      <p className="mt-4 max-w-2xl text-lg text-tinta-2">
        Elige dos personas y mira lado a lado las noticias y publicaciones que reunimos sobre cada una. La etapa judicial la asigna un
        clasificador automático: describe la noticia, no a la persona.
      </p>

      {estadoLista === "cargando" && (
        <div role="status">
          <span className="sr-only">Cargando candidatos…</span>
          <EsqueletoSelectores className="mt-8" />
        </div>
      )}

      {estadoLista === "error" && (
        <div className="hoja mt-8 p-5" role="alert">
          <p>No pudimos cargar la lista de candidatos.</p>
          <button type="button" className="boton mt-4" onClick={() => {
              setEstadoLista("cargando");
              setRecarga((n) => n + 1);
            }}>
            Reintentar
          </button>
        </div>
      )}

      {estadoLista === "listo" && candidatos.length === 0 && (
        <p className="mt-8 text-tinta-2">Todavía no hay candidatos para comparar.</p>
      )}

      {estadoLista === "listo" && candidatos.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Selector id="versus-a" etiqueta="Primera persona" value={left} onChange={(slug) => elegir(slug, right)} lista={candidatos} deshabilitado={right} />
          <Selector id="versus-b" etiqueta="Segunda persona" value={right} onChange={(slug) => elegir(left, slug)} lista={candidatos} deshabilitado={left} />
        </div>
      )}

      {estado === "cargando" && (
        <div role="status">
          <span className="sr-only">Cargando la comparación…</span>
          <EsqueletoComparacion />
        </div>
      )}

      {estado === "error" && (
        <div className="hoja mt-8 p-5" role="alert">
          <p>No pudimos cargar las noticias de esta comparación.</p>
          <button type="button" className="boton mt-4" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      )}

      {resultado && leftData && rightData && (
        <div className="mt-10 space-y-10">
          <div className="grid gap-6 sm:grid-cols-2">
            {columnas.map(({ data }) =>
              data ? (
                <div key={data.slug} className="hoja flex items-center gap-4 p-4">
                  <CandidatoAvatar slug={data.slug} nombre={data.nombre} size={72} className="rounded-lg" />
                  <div className="min-w-0">
                    <h2 className="titular text-2xl break-words">
                      <Link href={`/candidato/${data.slug}`} className="enlace">
                        {data.nombre}
                      </Link>
                    </h2>
                    <p className="mt-1 text-tinta-2">{data.partido}</p>
                    <p className="mt-1 text-sm text-tinta-2">{data.totalNoticias} noticias en total</p>
                  </div>
                </div>
              ) : null,
            )}
          </div>

          <div className="hoja overflow-hidden">
            <table className="w-full table-fixed text-left">
              <caption className="p-4 text-left font-bold">Noticias por etapa judicial</caption>
              <thead>
                <tr className="border-t border-linea">
                  <th scope="col" className="w-2/5 p-3 text-sm font-bold">
                    Etapa
                  </th>
                  <th scope="col" className="p-3 text-right text-sm font-bold break-words">
                    {leftData.nombre}
                  </th>
                  <th scope="col" className="p-3 text-right text-sm font-bold break-words">
                    {rightData.nombre}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ORDEN.map((k) => (
                  <tr key={k} className="border-t border-linea">
                    <th scope="row" className="p-3 text-sm font-semibold">
                      {GRAVEDAD[k].label}
                    </th>
                    <td className="p-3 text-right tabular-nums">{leftData.gravedadCounts?.[k] ?? 0}</td>
                    <td className="p-3 text-right tabular-nums">{rightData.gravedadCounts?.[k] ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 sm:gap-6">
            <Noticias candidato={leftData} noticias={resultado.left} />
            <Noticias candidato={rightData} noticias={resultado.right} />
          </div>
        </div>
      )}
    </div>
  );
}
