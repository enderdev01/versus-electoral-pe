# Pages

Run with `node scripts/control.mjs get <path>` (status, size) or `screenshot <path>` (picture). Observed 2026-12-14.

| Input | Expected output | Exit |
| --- | --- | --- |
| `screenshot` (no args) | `ok screenshot http://localhost:3000/ -> $TMPDIR/transparencia-electoral-screenshot.png`; light page with the ballot-box logo, "Ya votaste. Ahora mira si cumplen.", a district select and a ballot card with three promises | 0 |
| `screenshot /alcaldes --full-page --out <file>` | `ok screenshot http://localhost:3000/alcaldes -> <file>` | 0 |
| `screenshot //x` | `FAIL route must be a path starting with a single "/"` | 1 |
| `get /distrito/miraflores` | HTTP 200; 17 promises, 6 visible until "Ver las 17 promesas" | 0 |
| `get /distrito/san-juan-de-lurigancho --expect "Margiori"` | HTTP 200, text found | 0 |
| `get /distrito/lima-cercado` | HTTP 200; shows the Lima Metropolitana authority and says why | 0 |
| `get /noticias` | HTTP 200; up to 60 headlines with a short summary, grouped by day, 15 visible | 0 |
| `get /preguntar`, `/a-ciegas`, `/elecciones`, `/guias` | HTTP 200 | 0 |
| `get /versus` | HTTP 200 | 0 |
| `get /candidato` | HTTP 200 | 0 |
| `get /alcaldes` | HTTP 200 | 0 |
| `get /alcaldes/adelina-rivera-escudero` | HTTP 200 (any slug from `/api/candidatos`) | 0 |
| `get /alcaldes/distrito/miraflores` | HTTP 200 | 0 |
| `get "/alcaldes/versus?ambito=lima-metropolitana"` | HTTP 200 | 0 |
| `get /apoyanos --expect "Ko-fi"` | HTTP 200, text found | 0 |

## Edge cases

| Input | Observed |
| --- | --- |
| `get /distrito/zzz`, `/guias/zzz`, `/candidato/zzz`, `/alcaldes/zzz`, `/alcaldes/distrito/zzz` | HTTP 404. A `loading.tsx` above any of them turns it into 200 |
| `get /distrito/chorrillos` | HTTP 200; the winning list has no plan in our JNE cut and the page says so |
| `get /distrito/el-agustino --expect "vacante"` | HTTP 200; no mayor proclaimed |
| `/?distrito=comas` | Old shared link: the home opens with Comas selected |
| `get "/alcaldes/versus?candidato=zzz"` | HTTP 200 |
| `get /no-existe` | HTTP 404 |
| `get //evil.com` | `FAIL path must start with a single "/"`, exit 1, no request sent |

## Notes

- Promise boxes come from `src/lib/seguimiento-data.json`, empty until there is evidence. A box is ticked only for `cumplida`.
- Headlines are fetched from public RSS feeds when the home and `/noticias` regenerate (one hour). A feed that fails contributes nothing and the page still renders.
- Every public page has a loading skeleton in `src/components/Esqueletos.tsx`, keyed by route (`tests/esqueletos.test.ts` fails if a page has none). `CargaDeRuta` shows it 120 ms after a click, until the page arrives. To see one: production build, delay the `_rsc` responses in the browser, click a link. After a rebuild use a fresh port: Chrome keeps `_rsc` answers of the previous build and Next falls back to a full load.
- The chosen district lives in `localStorage` (`mi-distrito`), never on the server.
- The only ad is the Adsterra Smartlink (`src/components/SmartlinkLink.tsx`): one new tab per browser session (cookie `smartlink-opened`), on the first click on a news link or button (article links, "Ver todas las noticias", "Ver más noticias"). On that click an article opens in the current tab, because browsers allow one new tab per click. It also fires in local builds: block `profitableratecpmnetwork.com` when testing.
- `/local-admin/news-audit` answers 200 on loopback only; it is an operator tool, not a public feature. Do not exercise its POST/PATCH.
