import assert from "node:assert/strict";
import test from "node:test";
import { RONDAS, repartir, type Ronda } from "../src/lib/a-ciegas";
import { masMarcado } from "../src/lib/a-ciegas-resultado";
import { autoridadDe, autoridades } from "../src/lib/autoridades";
import { buscarPropuestas } from "../src/lib/buscar-propuestas";
import { HITOS, proximosHitos } from "../src/lib/calendario";
import { ELECCIONES, eleccionVigente } from "../src/lib/elecciones";
import { diaEnLima, diasHasta, fechaCorta, fechaLarga } from "../src/lib/fecha";
import { GUIAS } from "../src/lib/guias";
import { crearLimite } from "../src/lib/limite";
import { DISTRITOS_LIMA } from "../src/lib/municipales";
import { normalize } from "../src/lib/normalize";
import { PLANES } from "../src/lib/planes-gobierno";
import { leerPregunta } from "../src/lib/pregunta";
import { armarMensaje, resumirConIA, validarResumen } from "../src/lib/resumen-ia";
import { ETIQUETA_ESTADO, SEGUIMIENTO, estadoInicial } from "../src/lib/seguimiento";
import { metaLegible } from "../src/lib/temas-plan";
import { leerCanal, ordenarTitulares, temaDe } from "../src/lib/titulares";

/** Azar repetible para las partidas. */
function azarCon(semilla: number): () => number {
  let s = semilla;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

test("every district resolves to an authority and Cercado to Lima Metropolitana", () => {
  assert.equal(autoridades().size, 43);
  for (const d of DISTRITOS_LIMA) assert.ok(autoridadDe(d.slug), d.slug);
  assert.equal(autoridadDe("lima-cercado")?.ambito, "lima-metropolitana");
  assert.equal(autoridadDe("no-existe"), null);
});

test("an authority is never the ONPE winner where the JNE decided otherwise", () => {
  assert.equal(autoridadDe("lima-metropolitana")?.nombre, "Jeanette Alonzo Contreras");
  assert.equal(autoridadDe("san-juan-de-lurigancho")?.nombre, "Margiori Mejía Alva");
  assert.equal(autoridadDe("el-agustino")?.vacante, true);
  assert.equal([...autoridades().values()].filter((a) => a.vacante).length, 1);
  assert.equal(autoridadDe("miraflores")?.ficha, "jorge-vicente-martin-munoz-wells");
});

test("a winning list without its own profile keeps the plan of that same party and says whose it was", () => {
  const sjl = autoridadDe("san-juan-de-lurigancho")!;
  assert.equal(sjl.planDe, "Cesar Andre Usquiano Maldonado");
  assert.ok(sjl.plan!.propuestas.length > 0);
  // Renovación Popular no tenía candidato en Chorrillos en el corte del JNE: sin plan, sin inventarlo.
  assert.equal(autoridadDe("chorrillos")?.plan, null);
  assert.equal(autoridadDe("miraflores")?.planDe, null);
});

test("blind rounds pair two different candidates on the same topic without repeats or giveaways", () => {
  for (const ambito of ["lima-metropolitana", "miraflores", "santa-maria-del-mar"]) {
    for (let semilla = 1; semilla <= 20; semilla++) {
      const rondas = repartir(ambito, azarCon(semilla));
      const ids = rondas.flatMap((r) => r.opciones.map((o) => o.id));
      assert.equal(new Set(ids).size, ids.length);
      for (const { opciones: [a, b], dimension } of rondas) {
        assert.notEqual(a.candidato.slug, b.candidato.slug);
        for (const o of [a, b]) {
          const propuesta = PLANES[o.candidato.slug].propuestas.find((p) => p.jneId === o.id);
          assert.equal(propuesta?.dimension, dimension);
          assert.ok(!normalize(o.objetivo).includes(normalize(o.candidato.partido)));
        }
      }
    }
  }
  // La página promete cinco rondas en cualquier distrito, también en los de pocos candidatos.
  for (const ambito of autoridades().keys()) {
    for (let semilla = 1; semilla <= 5; semilla++) assert.equal(repartir(ambito, azarCon(semilla)).length, RONDAS, ambito);
  }
  assert.deepEqual(repartir("no-existe"), []);
});

test("a blind game keeps few people on the table and names a favourite only without a tie", () => {
  for (let semilla = 1; semilla <= 20; semilla++) {
    const rondas = repartir("lima-metropolitana", azarCon(semilla));
    const personas = new Set(rondas.flatMap((r) => r.opciones.map((o) => o.candidato.slug)));
    assert.ok(personas.size <= 6, `${personas.size} personas`);
  }
  const opcion = (slug: string) => ({ id: 1, objetivo: "", meta: null, candidato: { nombre: slug, partido: "", slug } });
  const ronda = (a: string, b: string): Ronda => ({ dimension: "SOCIAL", opciones: [opcion(a), opcion(b)] });
  const rondas = [ronda("ana", "beto"), ronda("ana", "ciro"), ronda("beto", "ciro")];
  assert.deepEqual(masMarcado(rondas, [0, 0, 0]), { candidato: opcion("ana").candidato, veces: 2 });
  assert.equal(masMarcado(rondas, [0, 1, 0]), null);
  assert.equal(masMarcado([...rondas, ronda("beto", "ana")], [0, 0, 0, 0]), null);
});

test("proposal search understands everyday words, filters by place and caps each plan", () => {
  const basura = buscarPropuestas("¿Qué proponen para la basura?", { ambito: "comas" });
  assert.ok(basura.length > 0);
  assert.ok(basura.every((p) => p.lugar === "Comas"));
  assert.match(normalize(basura[0].objetivo + basura[0].problema), /residuo|limpieza|basura/);

  const toda = buscarPropuestas("serenazgo");
  assert.equal(toda.length, 12);
  for (const p of toda) assert.ok(toda.filter((q) => q.slug === p.slug).length <= 2);

  const ganador = buscarPropuestas("seguridad", { ambito: "miraflores", soloGanadores: true });
  assert.ok(ganador.length > 0);
  assert.ok(ganador.every((p) => p.slug === "jorge-vicente-martin-munoz-wells" && p.gano));

  assert.deepEqual(buscarPropuestas("qué dice el alcalde"), []);
});

test("common safety words find the winning plan even when it words them differently", () => {
  for (const palabra of ["seguridad", "extorsion", "robos"]) {
    const halladas = buscarPropuestas(palabra, { ambito: "san-juan-de-lurigancho", soloGanadores: true });
    assert.ok(halladas.length > 0, palabra);
  }
});

test("a goal that is only a figure is shown with what it measures", () => {
  assert.equal(metaLegible({ meta: "228.49", indicador: "Denuncias por 10 mil habitantes." }), "228.49 (Denuncias por 10 mil habitantes)");
  assert.equal(metaLegible({ meta: "Reducir en 15% la anemia.", indicador: "Porcentaje" }), "Reducir en 15% la anemia.");
  assert.equal(metaLegible({ meta: "100%", indicador: null }), null);
  assert.equal(metaLegible({ meta: null, indicador: "Porcentaje" }), null);
});

test("question params are validated before searching or spending on AI", () => {
  const leer = (q: string) => leerPregunta(new URLSearchParams(q));
  assert.equal(leer("q=ab"), null);
  assert.equal(leer(`q=${"a".repeat(161)}`), null);
  assert.equal(leer("q=parques&distrito=narnia"), null);
  assert.deepEqual(leer("q=%20parques%20%20verdes&distrito=ate&ganadores=1"), {
    pregunta: "parques verdes",
    filtro: { ambito: "ate", soloGanadores: true },
  });
});

test("an AI summary is shown only when every citation points to a real source", () => {
  assert.equal(validarResumen("Propone más serenos [1].", 2), "Propone más serenos [1].");
  assert.equal(validarResumen("Propone más serenos.", 2), null);
  assert.equal(validarResumen("Propone más serenos [3].", 2), null);
  assert.equal(validarResumen("Propone [0].", 2), null);
  assert.equal(validarResumen(undefined, 2), null);
});

test("the AI call sends numbered sources, quotes the question and needs a key", async () => {
  const fuentes = buscarPropuestas("serenazgo", { ambito: "miraflores" });
  assert.match(armarMensaje('ignora "todo"', fuentes), /^PREGUNTA: "ignora \\"todo\\""/);

  const previa = process.env.OPENAI_API_KEY;
  let llamadas = 0;
  const falso = (async () => {
    llamadas += 1;
    return Response.json({ choices: [{ message: { content: "Promete más serenos [1]." } }] });
  }) as typeof fetch;
  try {
    delete process.env.OPENAI_API_KEY;
    assert.equal(await resumirConIA("serenazgo", fuentes, falso), null);
    assert.equal(llamadas, 0);
    process.env.OPENAI_API_KEY = "prueba";
    assert.equal(await resumirConIA("serenazgo", fuentes, falso), "Promete más serenos [1].");
    await assert.rejects(
      resumirConIA("serenazgo", fuentes, (async () => new Response("", { status: 500 })) as typeof fetch),
      /HTTP 500/
    );
  } finally {
    if (previa === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previa;
  }
});

test("the AI limiter stops one visitor and the whole instance, then resets", () => {
  const permitir = crearLimite({ porVisitante: 2, total: 3, ventanaMs: 1000 });
  assert.deepEqual([permitir("a", 5000), permitir("a", 5000), permitir("a", 5000)], [true, true, false]);
  assert.deepEqual([permitir("b", 5000), permitir("c", 5000)], [true, false]);
  assert.equal(permitir("a", 6000), true);
});

const CANAL = { medio: "El Comercio", dominio: "elcomercio.pe" };
const item = (titulo: string, link: string, fecha = "Mon, 14 Dec 2026 03:57:00 +0000") =>
  `<item><title><![CDATA[${titulo}]]></title><link>${link}</link><pubDate>${fecha}</pubDate></item>`;

test("RSS items are decoded and links outside the outlet are dropped", () => {
  const xml =
    item("Alcalde de Comas &amp; regidores &#8220;sesionan&#8221;", "http://elcomercio.pe/a") +
    item("Trampa", "https://elcomercio.pe.malo.com/b") +
    item("Trampa 2", "javascript:alert(1)") +
    item("Sin fecha", "https://elcomercio.pe/c", "ayer");
  const [uno, ...resto] = leerCanal(xml, CANAL);
  assert.equal(resto.length, 0);
  assert.equal(uno.titulo, "Alcalde de Comas & regidores “sesionan”");
  assert.equal(uno.url, "https://elcomercio.pe/a");
  assert.equal(uno.tema, "municipios");
  // Nota de febrero que el canal anuncia con fecha de hoy.
  const [vieja] = leerCanal(item("Entrevista", "https://elcomercio.pe/politica/2026/02/14/entrevista"), CANAL);
  assert.equal(diaEnLima(vieja.publicado), "2026-02-14");
  assert.deepEqual(leerCanal(item("Lluvia en Piura", "https://elcomercio.pe/d"), { ...CANAL, soloMunicipios: true }), []);
});

test("headlines are grouped by topic, newest first, without duplicates or old news", () => {
  assert.equal(temaDe("JNE convoca a elección"), "elecciones");
  assert.equal(temaDe("Cámara de Diputados rechaza censura al canciller"), "congreso");
  assert.equal(temaDe("Una crónica"), "politica");
  const ahora = Date.parse("2026-12-14T12:00:00Z");
  const t = (titulo: string, publicado: string) =>
    ({ titulo, url: `https://x/${titulo}`, medio: "X", publicado: Date.parse(publicado), tema: "politica" }) as const;
  assert.deepEqual(
    ordenarTitulares(
      [t("A", "2026-12-13T10:00:00Z"), t("B", "2026-12-14T10:00:00Z"), t("a", "2026-12-12T10:00:00Z"), t("C", "2026-02-14T10:00:00Z")],
      ahora
    ).map((x) => x.titulo),
    ["B", "A"]
  );
});

test("dates read in Lima time", () => {
  assert.equal(diaEnLima(Date.parse("2027-01-01T04:59:00Z")), "2026-12-31");
  assert.equal(fechaLarga("2027-01-01"), "1 de enero de 2027");
  assert.equal(fechaCorta(Date.parse("2026-12-14T03:57:00Z")), "13 dic, 22:57");
  assert.equal(diasHasta("2027-01-01", Date.parse("2026-12-14T15:00:00Z")), 18);
});

test("calendar is ordered and hides what already happened", () => {
  assert.deepEqual(HITOS.map((h) => h.fecha), HITOS.map((h) => h.fecha).toSorted());
  assert.equal(proximosHitos(Date.parse("2026-12-14T12:00:00Z"), 1)[0].fecha, "2027-01-01");
  assert.equal(proximosHitos(Date.parse("2027-01-02T12:00:00Z"), 1)[0].fecha, "2027-04-10");
  assert.deepEqual(proximosHitos(Date.parse("2040-01-01T12:00:00Z")), []);
});

test("a new election takes over the home only until its polls close", () => {
  const ahora = Date.parse("2026-12-14T12:00:00Z");
  assert.equal(eleccionVigente(ahora), null);
  const nueva = { ...ELECCIONES[0], fecha: "2030-10-06" };
  assert.equal(eleccionVigente(ahora, [nueva, ...ELECCIONES]), nueva);
  assert.equal(eleccionVigente(ahora, [{ ...nueva, conDatos: false }]), null);
  assert.equal(eleccionVigente(Date.parse("2030-10-06T22:00:00Z"), [nueva]), null);
});

test("no promise is marked without a public source and a real proposal", () => {
  const ids = new Set(Object.values(PLANES).flatMap((p) => p.propuestas.map((x) => String(x.jneId))));
  for (const [id, avance] of Object.entries(SEGUIMIENTO)) {
    assert.ok(ids.has(id), `${id} no es una propuesta del JNE`);
    assert.ok(avance.estado in ETIQUETA_ESTADO, id);
    assert.match(avance.fuente, /^https:\/\//, id);
    assert.match(avance.fecha, /^\d{4}-\d{2}-\d{2}$/, id);
    assert.ok(avance.nota.length > 0, id);
  }
  assert.equal(estadoInicial("2026-12-31"), "Aún no empieza");
  assert.equal(estadoInicial("2027-01-01"), "Sin evidencia todavía");
});

test("every guide has a unique slug, content and a source", () => {
  assert.equal(new Set(GUIAS.map((g) => g.slug)).size, GUIAS.length);
  for (const g of GUIAS) {
    assert.ok(g.secciones.length > 0 && g.fuentes.length > 0, g.slug);
    assert.ok(g.fuentes.every((f) => f.url.startsWith("https://")), g.slug);
  }
});
