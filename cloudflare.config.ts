import { bindings, defineConfig, defineWorker } from "cf/config";

export const DATABASE_ID = "6398d33a-efd7-4282-9365-2276f4636263";

export default defineConfig({
  worker: defineWorker({
    name: "versus-electoral",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-13",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: "versus-electoral-db", id: DATABASE_ID }),
      // "production" enciende Google Analytics y el popunder: se cambia al mover el dominio.
      SITE_ENV: bindings.text("preview"),
    },
  }),
});
