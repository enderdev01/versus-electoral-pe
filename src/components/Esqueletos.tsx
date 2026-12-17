import { Fragment, type ReactNode } from "react";
import { useMiDistrito } from "@/lib/mi-distrito";
import { Casilla } from "./Casilla";

/*
 * Un esqueleto por página, con la misma rejilla, los mismos márgenes y los
 * mismos tamaños de letra que la página real. Si cambia el diseño de una
 * página, cambia aquí su esqueleto. Son decorativos: quien los usa los oculta
 * a los lectores de pantalla y anuncia la carga con texto.
 */

/** Cuántos renglones ocupa un texto: [desde sm, en el teléfono]. */
type Renglones = [number, number];

function Veces({ n, children }: { n: number; children: ReactNode }) {
  return Array.from({ length: n }, (_, i) => <Fragment key={i}>{children}</Fragment>);
}

/** Un texto por llegar. Cada renglón mide 1lh de su letra, lo mismo que medirá el texto. */
function Texto({ className = "", renglones: [sm, movil] = [1, 1] }: { className?: string; renglones?: Renglones }) {
  return (
    <div className={className}>
      {Array.from({ length: Math.max(sm, movil) }, (_, i) => {
        const ancho = i >= movil ? "max-sm:hidden" : i > 0 && i === movil - 1 ? "max-sm:w-3/5" : "";
        const anchoSm = i >= sm ? "sm:hidden" : i > 0 && i === sm - 1 ? "sm:w-3/5" : "";
        return (
          <span key={i} className={`flex h-[1lh] items-center ${ancho} ${anchoSm}`}>
            <span className="esqueleto h-[0.72em] w-full" />
          </span>
        );
      })}
    </div>
  );
}

/** Enlace suelto, con su alto táctil. */
function Enlace({ className }: { className: string }) {
  return <Texto className={`flex h-11 items-center *:w-full ${className}`} />;
}

/** min-h: al lado de un campo, el botón real se estira a su alto. */
function Boton({ className }: { className: string }) {
  return <span className={`esqueleto block min-h-12 shrink-0 rounded-lg max-sm:w-full ${className}`} />;
}

function Campo({ className = "" }: { className?: string }) {
  return <span className={`esqueleto block h-13 w-full rounded-lg ${className}`} />;
}

function Etiqueta({ className = "w-44" }: { className?: string }) {
  return <Texto className={`mb-2 ${className}`} />;
}

const ANCHOS_FICHA = ["w-24", "w-36", "w-28", "w-40", "w-32", "w-36"];

function Fichas({ n, className = "" }: { n: number; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {ANCHOS_FICHA.slice(0, n).map((ancho, i) => (
        <span key={i} className={`esqueleto h-11 rounded-lg ${ancho}`} />
      ))}
    </div>
  );
}

/** Título y entradilla, como abren casi todas las páginas. */
function Encabezado({ ancho, titulo, bajada }: { ancho: string; titulo?: Renglones; bajada: Renglones }) {
  return (
    <>
      <Texto className={`titular text-4xl sm:text-5xl ${ancho}`} renglones={titulo} />
      <Texto className="mt-4 max-w-2xl text-lg" renglones={bajada} />
    </>
  );
}

function Pagina({ children }: { children: ReactNode }) {
  return <div className="contenedor py-10 sm:py-14">{children}</div>;
}

/** Filas de la cédula: una promesa y su casilla en blanco. */
function FilasDeCedula({ n, children }: { n: number; children: ReactNode }) {
  return (
    <Veces n={n}>
      <div className="flex min-h-20 items-center justify-between gap-4 border-t border-tinta px-4 py-3 first:border-t-0 sm:px-5">
        <div className="min-w-0 flex-1">{children}</div>
        <Casilla className="size-11" />
      </div>
    </Veces>
  );
}

function Portada() {
  return (
    <>
      <div className="border-b border-linea bg-hoja">
        <div className="contenedor grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
          <div>
            <Texto className="titular text-5xl sm:text-6xl lg:text-7xl" renglones={[2, 2]} />
            <Texto className="mt-5 max-w-xl text-lg" renglones={[2, 4]} />
            <div className="mt-7 max-w-lg">
              <Etiqueta />
              <div className="flex flex-col gap-3 sm:flex-row">
                <Campo />
                <Boton className="sm:w-44" />
              </div>
            </div>
          </div>
          <div className="overflow-hidden rounded-xl border-2 border-tinta bg-hoja">
            <div className="flex items-center gap-4 border-b-2 border-tinta bg-cedula p-4 sm:p-5">
              <span className="esqueleto size-[76px] shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <Texto className="titular w-32 text-2xl" />
                <Texto className="mt-1 max-w-64" />
                <Texto className="w-40 text-sm" />
              </div>
            </div>
            <FilasDeCedula n={3}>
              <Texto renglones={[2, 3]} />
            </FilasDeCedula>
            <div className="border-t border-tinta px-4 py-4 sm:px-5">
              <Enlace className="w-56" />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-cedula">
        <div className="contenedor grid gap-8 py-14 sm:py-20 lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-14">
          <div>
            <Texto className="titular max-w-72 text-4xl sm:text-5xl" />
            <Texto className="mt-4 text-lg" renglones={[4, 4]} />
            <Boton className="mt-6 sm:w-24" />
          </div>
          <MesaCiega />
        </div>
      </div>
    </>
  );
}

function Distritos() {
  return (
    <Pagina>
      <Encabezado ancho="max-w-80" bajada={[2, 3]} />
      {/* El botón de MiDistritoGuardado, solo para quien ya eligió. */}
      {useMiDistrito() && <Boton className="mt-6 sm:w-36" />}
      <div className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        <Veces n={24}>
          <div className="border-t border-linea py-3.5">
            <Texto className="w-40 text-lg" />
            <Texto className="mt-0.5 w-64" />
          </div>
        </Veces>
      </div>
    </Pagina>
  );
}

function Distrito() {
  return (
    <>
      <div className="border-b border-linea bg-hoja">
        <div className="contenedor py-8 sm:py-12">
          <Enlace className="w-40" />
          <Texto className="titular mt-2 max-w-72 text-5xl sm:max-w-sm sm:text-6xl" />
          <div className="mt-6 flex items-start gap-4 sm:items-center sm:gap-6">
            <span className="esqueleto size-20 shrink-0 rounded-lg sm:size-32" />
            <div className="min-w-0 max-w-xl flex-1">
              <Texto className="w-32" />
              <Texto className="titular mt-1 text-2xl sm:max-w-96 sm:text-3xl" renglones={[1, 2]} />
              <Texto className="mt-1 max-w-48 text-lg" />
              <Texto className="mt-2" renglones={[1, 3]} />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Boton className="sm:w-40" />
            <Enlace className="w-28" />
            <Enlace className="w-52" />
          </div>
        </div>
      </div>
      <div className="contenedor py-12 sm:py-16">
        <Texto className="titular max-w-64 text-3xl sm:text-4xl" />
        <Texto className="mb-6 mt-3 max-w-2xl text-lg" renglones={[2, 4]} />
        <Fichas n={5} />
        <div className="mt-5 overflow-hidden rounded-xl border-2 border-tinta bg-hoja">
          <FilasDeCedula n={5}>
            <Texto className="leading-snug sm:text-lg" renglones={[2, 5]} />
            <Texto className="mt-1.5 w-2/3" />
          </FilasDeCedula>
        </div>
      </div>
    </>
  );
}

/** Buscador y rejilla de CandidatosList, con lo que cada lista lleva encima. */
function Candidatos({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Etiqueta className="w-60" />
      <Campo className="max-w-md" />
      <Texto className="mt-3 w-28 text-sm" />
      <div className="mt-3 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        <Veces n={15}>
          <div className="flex items-center gap-4 border-t border-linea py-4">
            <span className="esqueleto size-16 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <Texto className="max-w-52" />
              <Texto className="mt-0.5 max-w-36 text-sm" />
              <Texto className="mt-0.5 w-20 text-sm" />
            </div>
          </div>
        </Veces>
      </div>
    </>
  );
}

function CandidatosLima() {
  return (
    <Pagina>
      <Candidatos>
        <Encabezado ancho="max-w-3xl" titulo={[1, 2]} bajada={[2, 3]} />
        <div className="mb-8 mt-7 flex flex-col gap-3 sm:flex-row">
          <Boton className="sm:w-40" />
          <Boton className="sm:w-64" />
        </div>
      </Candidatos>
    </Pagina>
  );
}

function CandidatosDeDistrito() {
  return (
    <div className="contenedor py-8 sm:py-12">
      <Candidatos>
        <Enlace className="w-40" />
        <Texto className="titular mt-3 max-w-3xl text-4xl sm:text-5xl" renglones={[1, 2]} />
        <div className="my-7 flex flex-col gap-3 sm:flex-row">
          <Boton className="sm:w-40" />
          <Boton className="sm:w-64" />
        </div>
      </Candidatos>
    </div>
  );
}

function CandidatosPresidenciales() {
  return (
    <Pagina>
      <Candidatos>
        <Encabezado ancho="max-w-2xl" titulo={[1, 2]} bajada={[3, 5]} />
        <div className="my-7">
          <Boton className="sm:w-60" />
        </div>
      </Candidatos>
    </Pagina>
  );
}

function FichaDeCandidato({ conPlan = false }: { conPlan?: boolean }) {
  return (
    <div className="contenedor py-8 sm:py-12">
      <Enlace className="w-56" />
      <div className="mt-3 flex items-start gap-4 sm:items-center sm:gap-6">
        <span className="esqueleto size-20 shrink-0 rounded-lg sm:size-32" />
        <div className="min-w-0 max-w-xl flex-1">
          <Texto className="titular text-3xl sm:text-5xl" renglones={[1, 2]} />
          <Texto className="mt-2 max-w-48 text-lg" />
          <Texto className="max-w-80" renglones={[1, 2]} />
        </div>
      </div>
      <div className="mt-6">
        <Boton className="sm:w-72" />
      </div>
      {conPlan && (
        <>
          <Texto className="titular mb-4 mt-12 max-w-56 text-3xl" />
          <EsqueletoPlan />
        </>
      )}
      <Texto className="titular mt-12 max-w-80 text-3xl" />
      <Texto className="mt-3 max-w-2xl" renglones={[2, 4]} />
      <Fichas n={4} className="mt-5" />
      <Campo className="mt-4" />
      <div className="mt-2">
        <Veces n={5}>
          <div className="border-t border-linea py-4 first:border-t-0">
            <Texto className="w-28 text-sm" />
            <Texto className="mt-1 max-w-3xl text-lg leading-snug" renglones={[1, 2]} />
            <Texto className="mt-1 max-w-3xl" renglones={[2, 3]} />
            <Texto className="mt-1.5 w-40 text-sm" />
          </div>
        </Veces>
      </div>
    </div>
  );
}

function Noticias() {
  return (
    <Pagina>
      <Encabezado ancho="max-w-52" bajada={[2, 4]} />
      <Fichas n={5} className="mt-6" />
      <div className="mt-8 border-t-2 border-tinta lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <Texto className="titular max-w-52 pt-5 text-2xl" />
        <div>
          <Veces n={6}>
            <div className="border-t border-linea py-6 first:border-t-0">
              <Texto className="w-56 py-0.5 text-sm" />
              <Texto className="mt-2 max-w-3xl text-xl leading-snug" renglones={[2, 3]} />
              <Texto className="mt-2 max-w-2xl leading-relaxed" renglones={[2, 4]} />
              <Texto className="mt-3 w-32 text-sm" />
            </div>
          </Veces>
        </div>
      </div>
    </Pagina>
  );
}

function Preguntar() {
  return (
    <Pagina>
      <Texto className="titular max-w-lg text-4xl sm:text-5xl" />
      <Texto className="mt-3 max-w-2xl text-lg" renglones={[2, 3]} />
      <div className="mt-7">
        <Etiqueta />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Campo />
          <Boton className="sm:w-32" />
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex items-center gap-3">
            <Texto className="w-14 shrink-0" />
            <Campo className="sm:w-72" />
          </div>
          <Enlace className="w-48" />
        </div>
      </div>
      <div className="mt-6 gap-4 md:flex md:items-center">
        <Texto className="w-24 shrink-0" />
        <Fichas n={4} className="max-md:mt-3" />
      </div>
      <div className="mt-4">
        <div className="mb-2 flex h-11 items-center">
          <Texto className="titular w-44 text-2xl" />
        </div>
        <div className="rounded-xl bg-cedula p-3 sm:p-4">
          <div className="flex gap-2">
            <span className="h-11 flex-1 rounded-lg bg-hoja" />
            <span className="esqueleto h-11 w-28 rounded-lg" />
          </div>
          <div className="mt-2.5 grid h-72 gap-2 max-md:grid-rows-2 md:h-44 md:grid-cols-3 lg:h-37">
            <span className="rounded-lg bg-hoja" />
            <span className="rounded-lg bg-hoja" />
            <span className="rounded-lg bg-hoja max-md:hidden" />
          </div>
        </div>
      </div>
    </Pagina>
  );
}

function ACiegas() {
  return (
    <div className="contenedor grid gap-12 py-10 sm:py-14 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-14">
      <div className="min-w-0">
        <Texto className="titular max-w-sm text-5xl sm:text-6xl" />
        <Texto className="mt-4 max-w-2xl text-lg" renglones={[3, 4]} />
        <div className="mt-7 max-w-lg">
          <Etiqueta className="w-32" />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Campo />
            <Boton className="sm:w-28" />
          </div>
        </div>
        <Texto className="mt-8 max-w-2xl" renglones={[1, 2]} />
      </div>
      <div className="min-w-0 rounded-2xl bg-cedula p-4 sm:p-6">
        <MesaCiega />
      </div>
    </div>
  );
}

/** DemoCiegas en reposo: dos cartas sin nombre y los huecos de las marcas. */
function MesaCiega() {
  return (
    <div className="relative h-104 sm:h-76">
      <div className="absolute inset-x-0 bottom-14 top-0 grid gap-3 max-sm:grid-rows-2 sm:grid-cols-2">
        <Veces n={2}>
          <div className="flex items-start justify-between gap-3 rounded-xl bg-hoja p-4 sm:p-5">
            <Texto className="min-w-0 flex-1 leading-snug" renglones={[6, 4]} />
            <Casilla className="size-10" />
          </div>
        </Veces>
      </div>
      <div className="absolute bottom-0 left-0 flex h-11 items-center gap-2">
        <Texto className="mr-1 w-24" />
        <Veces n={3}>
          <span className="size-10 rounded-lg border-2 border-dashed border-tinta/30" />
        </Veces>
      </div>
    </div>
  );
}

function Elecciones() {
  return (
    <Pagina>
      <Encabezado ancho="max-w-60" bajada={[1, 2]} />
      <div className="mt-7 max-w-2xl">
        <Texto className="mb-2 max-w-96" renglones={[1, 2]} />
        <Campo />
      </div>
      <div className="mt-12 grid gap-x-12 md:grid-cols-2">
        <Veces n={2}>
          <div className="border-t-2 border-tinta py-6">
            <Texto className="titular max-w-96 text-2xl sm:text-3xl" renglones={[1, 2]} />
            <Texto className="mt-2 w-60" />
            <Texto className="mt-2 text-lg" renglones={[3, 4]} />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Boton className="sm:w-40" />
              <Boton className="sm:w-40" />
            </div>
          </div>
        </Veces>
      </div>
      <div className="mt-12 rounded-xl bg-cedula p-5 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
        <div className="max-w-xl flex-1">
          <Texto className="titular w-52 text-2xl sm:text-3xl" />
          <Texto className="mt-2 text-lg" renglones={[2, 3]} />
        </div>
        <Boton className="mt-5 sm:mt-0 sm:w-24" />
      </div>
    </Pagina>
  );
}

function Guias() {
  return (
    <Pagina>
      <Encabezado ancho="max-w-36" bajada={[2, 3]} />
      <div className="mt-8 grid gap-x-12 md:grid-cols-2">
        <Veces n={6}>
          <div className="border-t border-linea py-6">
            <Texto className="titular max-w-sm text-2xl" renglones={[1, 2]} />
            <Texto className="mt-2 max-w-2xl" renglones={[2, 3]} />
          </div>
        </Veces>
      </div>
    </Pagina>
  );
}

function Guia() {
  return (
    <div className="contenedor py-8 *:max-w-3xl sm:py-12">
      <Enlace className="w-32" />
      <Texto className="titular mt-3 text-4xl sm:text-5xl" renglones={[2, 2]} />
      <Texto className="mt-5 text-xl leading-relaxed" renglones={[2, 4]} />
      <Veces n={4}>
        <div className="mt-10">
          <Texto className="titular max-w-sm text-2xl sm:text-3xl" />
          <Texto className="mt-3 text-lg leading-relaxed" renglones={[3, 6]} />
        </div>
      </Veces>
    </div>
  );
}

/** Los dos selectores con los que se arma una comparación. */
export function EsqueletoSelectores({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`grid gap-4 sm:grid-cols-2 ${className}`}>
      <Veces n={2}>
        <div>
          <Etiqueta className="w-32" />
          <Campo />
        </div>
      </Veces>
    </div>
  );
}

/** Dos candidatos presidenciales lado a lado: sus fichas, la tabla por etapa y sus noticias. */
export function EsqueletoComparacion() {
  return (
    <div aria-hidden="true" className="mt-10 space-y-10">
      <div className="grid gap-6 sm:grid-cols-2">
        <Veces n={2}>
          <div className="hoja flex items-center gap-4 p-4">
            <span className="esqueleto size-[72px] shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <Texto className="titular max-w-60 text-2xl" />
              <Texto className="mt-1 max-w-40" />
              <Texto className="mt-1 w-32 text-sm" />
            </div>
          </div>
        </Veces>
      </div>
      <div className="hoja overflow-hidden">
        <Texto className="w-64 max-w-full p-4" />
        <Veces n={6}>
          <div className="flex justify-between gap-6 border-t border-linea p-3">
            <Texto className="w-2/5 *:max-w-32" />
            <Texto className="w-8" />
            <Texto className="w-8" />
          </div>
        </Veces>
      </div>
    </div>
  );
}

/** Los temas plegados de un plan de gobierno. */
export function EsqueletoPlan() {
  return (
    <div aria-hidden="true">
      <Veces n={4}>
        <div className="flex min-h-14 items-center border-t border-linea py-3">
          <Texto className="w-48 text-lg" />
        </div>
      </Veces>
      <div className="border-t border-linea pt-2 text-sm">
        <Enlace className="w-64" />
      </div>
    </div>
  );
}

/** Las tres noticias de cada candidatura municipal. */
export function EsqueletoNoticias() {
  return (
    <div aria-hidden="true" className="mt-3 divide-y divide-linea border-t border-linea">
      <Veces n={3}>
        <div className="py-3">
          <Texto renglones={[2, 2]} />
          <Texto className="mt-1 w-40 text-sm" />
        </div>
      </Veces>
    </div>
  );
}

function Versus() {
  return (
    <Pagina>
      <Encabezado ancho="max-w-4xl" titulo={[1, 3]} bajada={[3, 5]} />
      <EsqueletoSelectores className="mt-8" />
    </Pagina>
  );
}

function EntradaMunicipal() {
  return (
    <Pagina>
      <Encabezado ancho="max-w-5xl" titulo={[1, 3]} bajada={[2, 3]} />
      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]">
        <div>
          <Etiqueta />
          <Campo />
          <Texto className="mt-2 max-w-96 text-sm" renglones={[1, 2]} />
        </div>
        <div>
          <Texto className="w-64" />
          <Texto className="mt-1 max-w-lg text-sm" renglones={[1, 2]} />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Veces n={5}>
              <span className="esqueleto h-12 rounded-lg" />
            </Veces>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Boton className="sm:w-64" />
        <Boton className="sm:w-44" />
      </div>
    </Pagina>
  );
}

function ComparacionMunicipal() {
  return (
    <>
      <div className="border-b border-linea bg-hoja py-4">
        <div className="contenedor flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Texto className="w-72 max-w-full" />
          <Boton className="sm:w-56" />
        </div>
      </div>
      <Pagina>
        <div className="max-w-4xl">
          <Texto className="titular max-w-xl text-4xl sm:text-5xl" renglones={[1, 2]} />
          <Texto className="mt-4 text-lg" renglones={[1, 3]} />
          <EsqueletoSelectores className="mt-6" />
        </div>
      </Pagina>
    </>
  );
}

function Apoyanos() {
  return (
    <Pagina>
      <div className="max-w-3xl">
        <Texto className="titular text-4xl sm:text-5xl" renglones={[1, 2]} />
        <Texto className="mt-4 text-lg" renglones={[2, 4]} />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="hoja flex flex-col items-center p-5">
          <Texto className="titular w-32 text-2xl" />
          <span className="esqueleto mt-3 h-56 w-48 rounded-[15px]" />
          <Texto className="mt-3 w-full max-w-96" renglones={[1, 2]} />
        </div>
        <div className="hoja flex flex-col items-center justify-center p-5">
          <Texto className="titular w-16 text-2xl" />
          <Texto className="mt-2 w-full max-w-96" renglones={[1, 2]} />
          <Boton className="mt-4 sm:w-44" />
        </div>
      </div>
      <Texto className="titular mt-12 max-w-72 text-2xl sm:mt-16 sm:text-3xl" />
      <div className="hoja mt-4 divide-y divide-linea sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Veces n={3}>
          <div className="p-4">
            <Texto className="max-w-56" />
            <Texto className="mt-1" renglones={[4, 3]} />
          </div>
        </Veces>
      </div>
    </Pagina>
  );
}

/** Por ruta; `*` es su último segmento variable. tests/esqueletos.test.ts exige uno por página. */
const ESQUELETOS: Record<string, ReactNode> = {
  "/": <Portada />,
  "/a-ciegas": <ACiegas />,
  "/alcaldes": <CandidatosLima />,
  "/alcaldes/*": <FichaDeCandidato conPlan />,
  "/alcaldes/distrito/*": <CandidatosDeDistrito />,
  "/alcaldes/versus": <EntradaMunicipal />,
  "/apoyanos": <Apoyanos />,
  "/candidato": <CandidatosPresidenciales />,
  "/candidato/*": <FichaDeCandidato />,
  "/distrito": <Distritos />,
  "/distrito/*": <Distrito />,
  "/elecciones": <Elecciones />,
  "/guias": <Guias />,
  "/guias/*": <Guia />,
  "/noticias": <Noticias />,
  "/preguntar": <Preguntar />,
  "/versus": <Versus />,
};

/** El esqueleto de la página que vive en esa dirección; null si no tiene. */
export function esqueletoDe({ pathname, searchParams }: URL): ReactNode {
  if (pathname === "/alcaldes/versus" && searchParams.has("ambito")) return <ComparacionMunicipal />;
  return ESQUELETOS[pathname] ?? ESQUELETOS[pathname.replace(/[^/]+$/, "*")] ?? null;
}
