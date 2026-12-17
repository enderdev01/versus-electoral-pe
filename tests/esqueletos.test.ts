import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { esqueletoDe } from "../src/components/Esqueletos";

const APP = "src/app";

const rutas = readdirSync(APP, { recursive: true, encoding: "utf8" })
  .filter((archivo) => /(^|\/)page\.tsx$/.test(archivo))
  // Herramienta de quien opera el sitio: ningún enlace lleva a ella.
  .filter((archivo) => !archivo.startsWith("local-admin/"))
  .map((archivo) => `/${archivo.replace(/\/?page\.tsx$/, "").replace(/\[\w+\]/g, "un-slug")}`);

const en = (ruta: string) => esqueletoDe(new URL(ruta, "https://versus.test"));

test("cada página tiene su esqueleto de carga", () => {
  assert.ok(rutas.length >= 17, `solo se encontraron ${rutas.length} páginas`);
  assert.deepEqual(rutas.filter((ruta) => en(ruta) === null), []);
});

test("una ruta fija gana a la variable y el versus municipal distingue si ya hay distrito", () => {
  assert.notEqual(en("/alcaldes/versus"), en("/alcaldes/un-slug"));
  assert.notDeepEqual(en("/alcaldes/versus"), en("/alcaldes/versus?ambito=comas"));
  assert.equal(en("/no-existe"), null);
});

test("ninguna ruta lleva loading.tsx: sin prefetch llega tarde y vuelve 200 los 404", () => {
  const archivos = readdirSync(APP, { recursive: true, encoding: "utf8" });
  assert.deepEqual(archivos.filter((archivo) => /(^|\/)loading\.tsx$/.test(archivo)), []);
});
