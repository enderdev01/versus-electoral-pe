<p align="center">
  <img src="assets/banner.svg" alt="Versus Electoral — candidaturas, propuestas y noticias de Lima" width="100%">
</p>

<p align="center">
  <b>Compará candidaturas municipales de Lima, sus propuestas y las noticias que las rodean.</b><br>
  <sub>Información pública, fuentes originales y clasificación asistida por IA para comparar con más contexto.</sub>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=next.js&logoColor=white">
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white">
  <img alt="OpenAI" src="https://img.shields.io/badge/OpenAI-412991?style=flat-square&logo=openai&logoColor=white">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Deploy-Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white">
</p>

<p align="center">
  <img src="screenshot.png" alt="Pantalla principal de Versus Electoral Perú" width="900">
</p>

---

## Qué hace

**Versus Electoral Perú** concentra la comparación de candidatos a las alcaldías de Lima, sus planes de gobierno y la cobertura periodística asociada. Ayuda a revisar información pública con contexto y a llegar siempre a la fuente original.

> La clasificación de noticias es automática y orientativa; no reemplaza la presunción de inocencia ni constituye una conclusión legal.

## Funcionalidades principales

- **Comparación cara a cara** de candidaturas de una misma alcaldía.
- **Exploración de Lima Metropolitana y alcaldías distritales**, con candidaturas y propuestas registradas.
- **Archivo de noticias** de más de 20 medios peruanos hasta diciembre de 2026, con enlace a la publicación de origen.
- **Clasificación contextual asistida por IA** para distinguir menciones relevantes de propuestas, opiniones o críticas.
- **Ingesta de planes de gobierno y fotografías** de candidatos.

## Flujo de uso

1. Elegí una alcaldía o abrí el modo **Versus**.
2. Revisá las candidaturas y sus propuestas oficiales.
3. Contrastá las noticias clasificadas y abrí la fuente original para ampliar el contexto.

## Arquitectura y stack

| Capa | Stack |
|------|-------|
| Framework | Next.js 16 (App Router) con vinext, en Cloudflare Workers |
| ORM | Prisma |
| Base de datos | Cloudflare D1 (SQLite), solo lectura desde la web |

No hay tareas programadas: la recopilación de noticias cerró en diciembre de 2026. La aplicación mantiene la capa web, la ingesta y Prisma en el mismo repositorio.

## Instalación y ejecución local

```bash
npm install
npx cf d1 migrations apply 6398d33a-efd7-4282-9365-2276f4636263 --dir migrations --local
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

## Configuración

El Worker, la base y las variables están en `cloudflare.config.ts`. `SITE_ENV=production` enciende Google Analytics y el popunder; con cualquier otro valor quedan apagados.

## Operación y scripts

```bash
npm run deploy                    # compilar y publicar el Worker
npm run ingest:planes-municipales # planes de gobierno
npm run ingest:fotos-municipales  # fotos de candidatos
```

## Estructura relevante

```text
src/app/        rutas y pantallas del App Router
src/components/ componentes de comparación y visualización
src/lib/        acceso a datos, clasificación y catálogos
prisma/         esquema
migrations/     SQL de la base D1
scripts/        ingestas y generación de manifiestos
public/         iconos, fotos y recursos estáticos
```

---

<p align="center"><sub>Hecho con ❤️ por <a href="https://github.com/anthoniriv">Anthoni Rivera</a></sub></p>
