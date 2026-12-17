# API routes (read-only)

Run with `node scripts/control.mjs get "<path>" [--expect <text>]`. Observed 2026-11-13.

| Route | Input | Expected output |
| --- | --- | --- |
| `GET /api/candidatos` | `eleccion=municipal-2026` | 200, JSON array of 485 items with `id, nombre, partido, slug, totalNoticias, peorGravedad, gravedadCounts` |
| `GET /api/candidatos` | `eleccion=presidencial-2026` | 200, JSON array of 36 items (first slug `alex-gonzalez-castillo`) |
| `GET /api/noticias` | `candidato=<slug>&limit=1` | 200, `{ noticias, total, page, totalPages }` |
| `GET /api/propuestas` | `candidato=<slug>` | 200, `{ plan: { jneId, expediente, fuenteUrl, pdfUrl, ... } }` |
| `GET /api/onpe/conteo` | none | 200, `{ conteo: { actualizado, ambitos[43] } }`; ambito 0 is `lima-metropolitana` with `actasPct` and up to 10 `filas`. Returns 503 when the DB is down |
| `GET /api/preguntar` | `q=<3 to 160 chars>`, optional `distrito=<slug>` or `todos`, `ganadores=1` | 200, `{ fuentes: [{ id, dimension, objetivo, meta, candidato, partido, slug, lugar, gano }], terminos }`, at most 12. Without `distrito`, a district named in `q` filters by it |
| `GET /api/preguntar/indice` | none (the page adds `?v=<hash>`) | 200, `{ planes, filas }`: all 7,020 proposals, about 3 MB of JSON. The page downloads it when the form gets focus and searches in a worker |
| `GET /api/preguntar/resumen` | `q` and `ids=<proposal ids, at most 12>`; the page adds `v=<VERSION_RESUMEN>`, because the CDN keeps answers for a week across deployments | 200, plain text that streams line by line: `# answer`, `## shared idea`, `[n] what source n proposes` (format in `src/lib/resumen.ts`). A line that cites no real source, or a figure its source does not say, is dropped; 204 without a key or when no line survives. **Each call with a key costs money**: to test, point `ANTHROPIC_BASE_URL` or `OPENAI_BASE_URL` at a local stub. `.env` is loaded even if the shell unsets the key: set it to an empty string instead |
| `GET /api/a-ciegas` | optional `distrito=<slug>` | 200, `{ rondas: [5] }`, different on every call |

## Edge cases

| Input | Observed |
| --- | --- |
| `/api/candidatos` with no `eleccion` | 200, 485 items (municipal default) |
| `/api/candidatos?eleccion=zzz` | 200, falls back to the municipal list instead of rejecting |
| `/api/preguntar?q=a`, `/api/preguntar?q=parques&distrito=zzz`, `/api/a-ciegas?distrito=zzz` | 400 |
| `/api/preguntar/resumen`, more than 60 calls an hour from one IP | 429, empty; the page then shows the proposals without a summary |
| `/api/preguntar/resumen` without `ids` or with one that does not exist | 400 |
| `/api/propuestas` without `candidato` | 400 `{"error":"Falta el candidato"}` |
| `/api/propuestas?candidato=nope` | 200 `{"plan":null}` |
| `/api/noticias?candidato=nope&page=0` | **500** with a Prisma error text in the body (internal detail leaks). Pre-existing, not fixed here |
| `/api/noticias?...&limit=9999` | 200; only 1 news item exists for the test slug, so the cap on `limit` is unconfirmed |
