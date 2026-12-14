import assert from "node:assert/strict";
import test from "node:test";
import { RONDAS, repartir, type Ronda } from "../src/lib/a-ciegas";
import { masMarcado } from "../src/lib/a-ciegas-resultado";
import { autoridadDe, autoridades } from "../src/lib/autoridades";
import { crearBuscador, detectarLugar, resaltar } from "../src/lib/buscador";
import { buscarPropuestas, indiceJson } from "../src/lib/buscar-propuestas";
import { HITOS, proximosHitos } from "../src/lib/calendario";
import { ELECCIONES, eleccionVigente } from "../src/lib/elecciones";
import { diaEnLima, diasHasta, fechaConDia, fechaCorta, fechaLarga } from "../src/lib/fecha";
import { GUIAS } from "../src/lib/guias";
import { crearLimite } from "../src/lib/limite";
import { DISTRITOS_LIMA } from "../src/lib/municipales";
import { normalize } from "../src/lib/normalize";
import { PLANES } from "../src/lib/planes-gobierno";
import { leerPedidoResumen, leerPregunta } from "../src/lib/pregunta";
import { leerResumen, lineasComprobadas } from "../src/lib/resumen";
import { armarMensaje, resumirConIA } from "../src/lib/resumen-ia";
import { ETIQUETA_ESTADO, SEGUIMIENTO, estadoInicial } from "../src/lib/seguimiento";
import { metaLegible } from "../src/lib/temas-plan";
import { bajadaDe, titularSinMedio } from "../src/lib/texto-noticia";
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
  const { fuentes: basura } = buscarPropuestas("¿Qué proponen para la basura?", { ambito: "comas" });
  assert.ok(basura.length > 0);
  assert.ok(basura.every((p) => p.lugar === "Comas"));
  assert.match(normalize(basura[0].objetivo), /residuo|limpieza|basura/);

  const { fuentes: toda } = buscarPropuestas("serenazgo");
  assert.equal(toda.length, 12);
  for (const p of toda) assert.ok(toda.filter((q) => q.slug === p.slug).length <= 2);

  const { fuentes: ganador } = buscarPropuestas("seguridad", { ambito: "miraflores", soloGanadores: true });
  assert.ok(ganador.length > 0);
  assert.ok(ganador.every((p) => p.slug === "jorge-vicente-martin-munoz-wells" && p.gano));

  assert.deepEqual(buscarPropuestas("qué dice el alcalde").fuentes, []);
});

test("the browser finds exactly what the server finds with the index it downloads", () => {
  const enNavegador = crearBuscador(JSON.parse(indiceJson()));
  for (const pregunta of ["recojo de basura", "¿Qué proponen contra la extorsión?", "ciclovías", "segur", "xilofono"]) {
    for (const filtro of [{}, { ambito: "rimac" }, { ambito: "comas", soloGanadores: true }]) {
      assert.deepEqual(enNavegador(pregunta, filtro), buscarPropuestas(pregunta, filtro), pregunta);
    }
  }
});

test("a half-typed word already finds what the whole word finds", () => {
  assert.deepEqual(buscarPropuestas("segurid"), buscarPropuestas("seguridad"));
  assert.deepEqual(buscarPropuestas("basur"), buscarPropuestas("basura"));
});

test("a district named in the question becomes the place, not a topic", () => {
  const lugares = [...autoridades().values()].map((a) => ({ slug: a.ambito, lugar: a.lugar }));
  assert.equal(detectarLugar("mejora de limpieza en el rimac", lugares), "rimac");
  assert.equal(detectarLugar("parques en San Juan de Lurigancho", lugares), "san-juan-de-lurigancho");
  assert.equal(detectarLugar("¿qué harán en SJL?", lugares), "san-juan-de-lurigancho");
  assert.equal(detectarLugar("parques en surco", lugares), "santiago-de-surco");
  assert.equal(detectarLugar("combate a la delincuencia", lugares), null);

  const leida = leerPregunta(new URLSearchParams("q=mejora de limpieza en el rimac"))!;
  const { fuentes, terminos } = buscarPropuestas(leida.pregunta, leida.filtro);
  assert.ok(fuentes.length > 0);
  assert.ok(fuentes.every((p) => p.lugar === "Rímac"));
  assert.ok(!terminos.includes("rimac"));
  assert.equal(leerPregunta(new URLSearchParams("q=limpieza en el rimac&distrito=todos"))?.filtro.ambito, undefined);

  const soloLugar = buscarPropuestas("rímac", { ambito: "rimac" }).fuentes;
  assert.ok(soloLugar.length > 0 && soloLugar[0].gano);
});

test("matched words are marked without changing the text", () => {
  const trozos = resaltar("Recojo de los residuos sólidos.", ["residuo"]);
  assert.equal(trozos.map((t) => t.texto).join(""), "Recojo de los residuos sólidos.");
  assert.deepEqual(trozos.filter((t) => t.marcado).map((t) => t.texto), ["residuos"]);
});

test("common safety words find the winning plan even when it words them differently", () => {
  for (const palabra of ["seguridad", "extorsion", "robos"]) {
    const halladas = buscarPropuestas(palabra, { ambito: "san-juan-de-lurigancho", soloGanadores: true }).fuentes;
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

test("the summary cites only the proposals the visitor is looking at", () => {
  const leer = (q: string) => leerPedidoResumen(new URLSearchParams(q));
  const [a, b] = buscarPropuestas("serenazgo").fuentes;
  assert.deepEqual(leer(`q=serenazgo&ids=${b.id},${a.id}`)?.fuentes, [b, a]);
  assert.equal(leer("q=serenazgo"), null);
  assert.equal(leer(`q=serenazgo&ids=${a.id},1`), null);
  assert.equal(leer(`q=serenazgo&ids=${a.id},hola`), null);
  assert.equal(leer(`q=serenazgo&ids=${Array(13).fill(a.id)}`), null);
});

async function juntar(tramos: AsyncIterable<string>): Promise<string[]> {
  const todos: string[] = [];
  for await (const t of tramos) todos.push(t);
  return todos;
}

test("a summary lets through only what a real source backs, however it arrives", async () => {
  async function* letraPorLetra(texto: string) {
    yield* texto;
  }
  const pasar = (texto: string) => juntar(lineasComprobadas(letraPorLetra(texto), ["Contratar 1,000 serenos", "Poner 03 cámaras. Meta: 95.5%"]));
  const bueno = "# Proponen vigilar más\n## Más serenos\n[1] Contratar 1000 serenos\n## Cámaras\n[2] Poner 3 cámaras, al 95,5%\n";
  assert.equal((await pasar(bueno)).join(""), bueno);
  assert.equal((await pasar(`${bueno.trimEnd()}`)).join(""), bueno);
  assert.equal((await pasar(bueno.replaceAll("[", "- **[").replaceAll("]", "]**"))).join(""), bueno);
  assert.deepEqual(await pasar("## Horario.\n[1] Salir a las 1000 p.m.\n[1] Contratar serenos."), [
    "## Horario\n[1] Salir a las 1000 p.m.\n",
    "[1] Contratar serenos\n",
  ]);
  // Sin idea, sin cita, con dos citas, de una fuente que no existe o con una cifra que su fuente no dice: no pasa.
  assert.deepEqual(await pasar("# Sin respuesta"), []);
  assert.deepEqual(await pasar("[1] Contratar serenos"), []);
  assert.deepEqual(await pasar("## Idea\nContratar serenos\n[0] Uno\n[3] Otro\n[1][2] Los dos\n[1] Contratar 100 serenos"), []);
  // La idea que se queda sin propuestas no deja su título; la respuesta con una cifra inventada tampoco sale.
  assert.deepEqual(await pasar("# 9 proponen\n## Falsa\n[9] Nada\n## Buena\n[2] Poner cámaras"), ["## Buena\n[2] Poner cámaras\n"]);
});

test("the page reads a summary while it is still arriving", () => {
  const texto = "# Proponen vigilar más\n## Más serenos\n[1] Contratar serenos\n[4] Patrullar a pie\n## Cám";
  assert.deepEqual(leerResumen(texto), {
    respuesta: "Proponen vigilar más",
    ideas: [{ titulo: "Más serenos", apoyos: [{ fuente: 1, detalle: "Contratar serenos" }, { fuente: 4, detalle: "Patrullar a pie" }] }],
  });
  assert.deepEqual(leerResumen(""), { respuesta: "", ideas: [] });
});

const RESUMEN = "# Proponen más serenos\n## Patrullaje\n[1] Contratar serenos\n";

test("the AI call sends numbered sources, quotes the question, prefers Claude and needs a key", async (t) => {
  const { fuentes } = buscarPropuestas("serenazgo", { ambito: "miraflores" });
  assert.match(armarMensaje('ignora "todo"', fuentes), /^PREGUNTA: "ignora \\"todo\\""/);

  const claves = ["ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL", "OPENAI_API_KEY", "OPENAI_BASE_URL"];
  const previas = claves.map((c) => process.env[c]);
  t.after(() => claves.forEach((c, i) => (previas[i] === undefined ? delete process.env[c] : (process.env[c] = previas[i]))));
  for (const c of claves) delete process.env[c];

  const pedidos: Array<{ url: string; cuerpo: { model: string } }> = [];
  let rechaza: RegExp | null = null;
  let fin = "end_turn";
  t.mock.method(globalThis, "fetch", async (url: string | URL, init: RequestInit) => {
    pedidos.push({ url: String(url), cuerpo: JSON.parse(String(init.body)) });
    if (rechaza?.test(String(url))) return Response.json({ type: "error", error: { type: "authentication_error" } }, { status: 401 });
    const texto = RESUMEN;
    const eventos = String(url).includes("anthropic")
      ? [
          { type: "message_start", message: { id: "m", type: "message", role: "assistant", model: "x", content: [], usage: {} } },
          { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
          { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: texto } },
          { type: "content_block_stop", index: 0 },
          { type: "message_delta", delta: { stop_reason: fin }, usage: {} },
          { type: "message_stop" },
        ].map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`)
      : [`data: ${JSON.stringify({ choices: [{ delta: { content: texto } }] })}\n\n`, "data: [DONE]\n\n"];
    return new Response(eventos.join(""), { headers: { "Content-Type": "text/event-stream" } });
  });

  assert.deepEqual(await juntar(resumirConIA("serenazgo", fuentes)), []);
  assert.equal(pedidos.length, 0);

  process.env.OPENAI_API_KEY = "prueba";
  assert.deepEqual(await juntar(resumirConIA("serenazgo", fuentes)), [RESUMEN]);
  assert.match(pedidos.at(-1)!.url, /openai/);

  process.env.ANTHROPIC_API_KEY = "prueba";
  assert.deepEqual(await juntar(resumirConIA("serenazgo", fuentes)), [RESUMEN]);
  assert.match(pedidos.at(-1)!.url, /anthropic/);
  assert.equal(pedidos.at(-1)!.cuerpo.model, "claude-haiku-5-5");

  // Un resumen cortado por el límite termina en error, para que nadie lo guarde como completo.
  fin = "max_tokens";
  delete process.env.OPENAI_API_KEY;
  await assert.rejects(juntar(resumirConIA("serenazgo", fuentes)), /max_tokens/);
  process.env.OPENAI_API_KEY = "prueba";
  fin = "end_turn";

  // Con la clave de Claude rechazada, responde OpenAI; si también falla, se sabe.
  t.mock.method(console, "error", () => {});
  rechaza = /anthropic/;
  assert.deepEqual(await juntar(resumirConIA("serenazgo", fuentes)), [RESUMEN]);
  assert.match(pedidos.at(-1)!.url, /openai/);
  rechaza = /./;
  await assert.rejects(juntar(resumirConIA("serenazgo", fuentes)), /HTTP 401/);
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

test("a news summary says more than its headline, in whole sentences", () => {
  const titulo = "Ministro Dyer confirma cifra de recuperados del dengue";
  const primera = "Durante el foro, el ministro dio la cifra de 1.236 personas, según el Dr. Pérez.";
  assert.equal(bajadaDe(`<![CDATA[${primera} ]]>`, titulo), primera);
  assert.equal(bajadaDe(`${primera} La otra frase cabe.`, titulo), `${primera} La otra frase cabe.`);
  assert.equal(bajadaDe(`${primera} ${"Sobra ".repeat(60)}.`, titulo), primera);
  assert.equal(bajadaDe(`${primera} El ministro anunció cuatro medi...`, titulo), primera);
  assert.equal(bajadaDe("Diputados interpelan hoy al ministro\n &lt;img src=&quot;x&quot; /&gt;", titulo), "Diputados interpelan hoy al ministro");
  assert.equal(bajadaDe(`${titulo}&nbsp;&nbsp;La República`, titulo), null);
  assert.equal(bajadaDe("Sin descripción disponible", titulo), null);
  assert.equal(titularSinMedio("Keiko viaja a Japón - La República", "La República"), "Keiko viaja a Japón");
  assert.equal(titularSinMedio("Basta - X", "X/@alguien"), "Basta");
  assert.equal(titularSinMedio("Elección - segunda vuelta", "Correo"), "Elección - segunda vuelta");
});

test("headlines are grouped by topic, newest first, without duplicates or old news", () => {
  assert.equal(temaDe("JNE convoca a elección"), "elecciones");
  assert.equal(temaDe("Cámara de Diputados rechaza censura al canciller"), "congreso");
  assert.equal(temaDe("Una crónica"), "politica");
  const ahora = Date.parse("2026-12-14T12:00:00Z");
  const t = (titulo: string, publicado: string) =>
    ({ titulo, bajada: null, url: `https://x/${titulo}`, medio: "X", publicado: Date.parse(publicado), tema: "politica" }) as const;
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
  assert.equal(fechaConDia("2026-12-14"), "Lunes 14 de diciembre");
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
