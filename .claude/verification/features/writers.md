# Commands that write (not wrapped)

None of these has a `control.mjs` command, on purpose: running them changes the database or committed files. Run them only when the human asks.

| Command | Writes |
| --- | --- |
| `cf d1 query`, `cf d1 migrations apply` without `--local` | the live D1 database |
| `npm run ingest:planes-municipales`, `ingest:fotos-municipales` | files under `public/` |
| `npm run gen:fotos-manifest`, `gen:avatars` | generated manifest and images |

Read-only checks that are safe: `npm run check:site-url`.
