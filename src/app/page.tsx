import Link from "next/link";
import { Casilla } from "@/components/Casilla";
import { Hitos } from "@/components/Hitos";
import { ListaTitulares } from "@/components/ListaTitulares";
import { PortadaDistrito, type CedulaPortada } from "@/components/PortadaDistrito";
import { repartir } from "@/lib/a-ciegas";
import { autoridades } from "@/lib/autoridades";
import { proximosHitos } from "@/lib/calendario";
import { ELECCIONES, eleccionVigente } from "@/lib/elecciones";
import { diaEnLima, diasHasta, fechaLarga } from "@/lib/fecha";
import { PERIODO } from "@/lib/periodo";
import { TEMAS_PLAN } from "@/lib/temas-plan";
import { obtenerTitulares } from "@/lib/titulares";

// isr-budget-ok: los titulares cambian cada hora y es una sola ruta, unas 720 escrituras al mes.
export const revalidate = 3600;

const EJEMPLOS = ["serenazgo y cámaras", "recojo de basura", "pistas y veredas", "salud mental"];

function cedulas(): CedulaPortada[] {
  return [...autoridades().values()].map((a) => {
    // Una por tema, para que la muestra no sea solo de seguridad.
    const propuestas = a.plan?.propuestas ?? [];
    const muestra = Object.keys(TEMAS_PLAN).flatMap((t) => propuestas.find((p) => p.dimension === t) ?? []);
    return {
      slug: a.ambito,
      lugar: a.lugar,
      nombre: a.nombre,
      partido: a.partido,
      estado: a.estado,
      foto: a.ficha,
      vacante: a.vacante,
      promesas: muestra.slice(0, 3).map((p) => p.objetivo),
      total: propuestas.length,
    };
  });
}

/** Cada día abre con un distrito distinto, para no favorecer siempre al mismo. */
function distritoDelDia(opciones: CedulaPortada[], ahora: number): string {
  const completas = opciones.filter((c) => c.foto && c.promesas.length === 3);
  return completas[Math.floor(ahora / 86_400_000) % completas.length].slug;
}

async function ahoraAlRegenerar(): Promise<number> {
  return Date.now();
}

export default async function Home() {
  const [ahora, titulares] = await Promise.all([ahoraAlRegenerar(), obtenerTitulares()]);
  const opciones = cedulas();
  const vigente = eleccionVigente(ahora);
  const faltan = diasHasta(PERIODO.inicio, ahora);
  const [duelo] = repartir();

  return (
    <>
      {vigente && (
        <p className="bg-tinta text-white">
          <span className="contenedor flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
            <span>{vigente.nombre}: se vota el {fechaLarga(vigente.fecha)}.</span>
            <Link prefetch={false} href={vigente.listaPath} className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
              Ver {vigente.cargo}
            </Link>
          </span>
        </p>
      )}

      <section className="border-b border-linea bg-hoja">
        <PortadaDistrito cedulas={opciones} inicial={distritoDelDia(opciones, ahora)}>
          <h1 className="titular text-5xl sm:text-6xl lg:text-7xl">Ya votaste. Ahora mira si cumplen.</h1>
          <p className="mt-5 max-w-xl text-lg text-tinta-2">
            {faltan > 0
              ? `Los nuevos alcaldes asumen en ${faltan} ${faltan === 1 ? "día" : "días"}. `
              : "Los nuevos alcaldes ya están en funciones. "}
            Aquí está cada promesa de su plan oficial, con su meta y una casilla que solo marcamos cuando hay pruebas.
          </p>
        </PortadaDistrito>
      </section>

      {duelo && (
        <section className="bg-cedula">
          <div className="contenedor grid gap-8 py-14 sm:py-20 lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-14">
            <div>
              <h2 className="titular text-4xl sm:text-5xl">Versus a ciegas</h2>
              <p className="mt-4 text-lg">
                Dos propuestas reales, sin decir de quién son. Marca la que prefieres cinco veces y descubre a quién elegiste.
              </p>
              <Link prefetch={false} href="/a-ciegas" className="boton mt-6 max-sm:w-full">Jugar</Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {duelo.opciones.map((o) => (
                <li key={o.id} className="flex flex-col justify-between gap-6 rounded-xl bg-hoja p-5">
                  <p className="line-clamp-6 text-lg font-semibold leading-snug">{o.objetivo}</p>
                  <span className="flex items-center gap-3 text-tinta-2">
                    <Casilla className="size-9" />
                    Candidato oculto
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="contenedor py-14 sm:py-20">
        <div className="max-w-3xl">
          <h2 className="titular text-4xl sm:text-5xl">Pregúntale a los 485 planes</h2>
          <p className="mt-4 text-lg text-tinta-2">
            Busca en 7,020 propuestas registradas en el JNE. La IA las resume y te dice de cuál sale cada frase.
          </p>
          <form action="/preguntar" className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="portada-pregunta" className="sr-only">Tu pregunta</label>
            <input
              id="portada-pregunta"
              name="q"
              type="search"
              required
              minLength={3}
              maxLength={160}
              enterKeyHint="search"
              placeholder="¿Qué proponen contra la extorsión?"
              className="campo"
            />
            <button type="submit" className="boton shrink-0">Preguntar</button>
          </form>
          <ul className="mt-4 flex flex-wrap gap-2">
            {EJEMPLOS.map((e) => (
              <li key={e}>
                <Link prefetch={false} href={`/preguntar?q=${encodeURIComponent(e)}`} className="ficha">{e}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-linea bg-hoja">
        <div className="contenedor grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div>
            <h2 className="titular text-3xl sm:text-4xl">Lo último en política</h2>
            {titulares.length > 0 ? (
              <>
                <ListaTitulares titulares={titulares.slice(0, 6)} />
                <Link prefetch={false} href="/noticias" className="enlace mt-4 inline-flex min-h-11 items-center">Ver todas las noticias</Link>
              </>
            ) : (
              <p className="mt-4 text-tinta-2">Los medios no respondieron en la última actualización. Vuelve a intentarlo en una hora.</p>
            )}
          </div>
          <div>
            <h2 className="titular text-3xl sm:text-4xl">Fechas que importan</h2>
            <Hitos hitos={proximosHitos(ahora, 4)} hoy={diaEnLima(ahora)} />
          </div>
        </div>
      </section>

      <section className="contenedor py-14 sm:py-20">
        <h2 className="titular text-3xl sm:text-4xl">El archivo de 2026</h2>
        <p className="mt-3 max-w-2xl text-lg text-tinta-2">
          Candidatos, planes, noticias y resultados siguen aquí, para comparar lo que se dijo con lo que se hizo.
        </p>
        <ul className="mt-6 grid gap-x-12 md:grid-cols-2">
          {ELECCIONES.map((e) => (
            <li key={e.id} className="border-t border-linea py-5">
              <h3 className="text-xl font-bold">{e.nombre}</h3>
              <p className="mt-2 text-tinta-2">{e.resultado}</p>
              <p className="mt-2 flex flex-wrap gap-x-6">
                <Link prefetch={false} href={e.listaPath} className="enlace inline-flex min-h-11 items-center">Ver candidatos</Link>
                <Link prefetch={false} href={e.versusPath} className="enlace inline-flex min-h-11 items-center">Comparar dos</Link>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
