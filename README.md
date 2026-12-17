# Versus Electoral Perú

**Ya votaste. Ahora mira si cumplen.** Una web para seguir lo que prometieron los alcaldes de Lima, con datos del JNE y la ONPE y siempre con la fuente a la vista.

![Portada de Versus Electoral](screenshot.png)

## Qué ofrece

| Ruta | Para qué sirve |
|------|----------------|
| `/distrito/[distrito]` | Quién gobierna desde 2027, qué prometió en su plan oficial y qué casillas ya se marcaron |
| `/preguntar` | Buscar con palabras propias en 7,020 propuestas; la IA resume y cita cada fuente |
| `/a-ciegas` | Elegir entre propuestas reales sin ver de quién son |
| `/noticias` | Noticias del día de cuatro medios: titular, bajada breve y enlace a la nota |
| `/guias` | Pedir información, revocatoria, quién asume, quién organiza las elecciones |
| `/elecciones` | Archivo 2026: candidatos, planes, noticias, comparadores y resultados |

> La clasificación de noticias y los resúmenes son automáticos. Describen la noticia o el plan, no a la persona, y no reemplazan la presunción de inocencia.

## Cómo crece con los años

**Marcar una promesa.** Agrega una entrada en `src/lib/seguimiento-data.json` con el `jneId` de la propuesta, su estado (`en-marcha`, `cumplida` o `incumplida`), una nota, la fecha y la fuente. Sin fuente, las pruebas fallan. El formato está en `src/lib/seguimiento.ts`.

**Cambió una autoridad.** Actualiza `PROCLAMACIONES` en `src/lib/conteo-oficial.ts` o `CON_CREDENCIAL` en `src/lib/autoridades.ts`.

**Fecha o guía nueva.** Un elemento más en `src/lib/calendario.ts` o en `src/lib/guias.ts`.

**Nueva elección.**

1. Agrega la entrada en `src/lib/elecciones.ts` con su fecha. La portada la anuncia sola hasta que cierren las mesas y después queda en el archivo.
2. Carga el padrón y los planes con `scripts/generar-municipales.ts`, `npm run ingest:planes-municipales` y `npm run ingest:fotos-municipales`.
3. En la noche electoral, llena `src/lib/exit-poll.ts` (boca de urna) y `src/lib/conteo-oficial-data.json` (conteo): `/elecciones` y `/distrito` los muestran.
4. Actualiza `src/lib/periodo.ts` cuando empiece la nueva gestión.

## Desarrollo

```bash
npm install
cp .env.example .env
npm run db:migrate:dev
npm run db:seed
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Antes de enviar cambios: `node scripts/control.mjs verify`.

| Variable | Uso |
|----------|-----|
| `DATABASE_URL` | Postgres mediante pooler: candidatos y noticias de 2026 |
| `DIRECT_URL` | Conexión directa para migraciones |
| `ANTHROPIC_API_KEY` | Resumen con IA en `/preguntar`, con Claude Haiku 5.5. Cambiarla pide un despliegue nuevo |
| `ANTHROPIC_MODEL` | Otro modelo de Claude para el resumen (opcional) |
| `OPENAI_API_KEY` | Responde el resumen si no hay clave de Anthropic o si Claude falla. Sin ninguna de las dos, la página muestra las propuestas sin resumen |
| `OPENAI_MODEL` | Modelo de OpenAI, `gpt-4o-mini` por defecto |
| `OPENAI_BASE_URL` | Solo si se usa un servicio compatible con OpenAI en otra dirección |

Las páginas de distrito, preguntas, versus a ciegas y guías no usan la base de datos: sus datos viajan en el repositorio. No hay tareas programadas; los titulares se piden a los canales RSS cuando la página se regenera, una vez por hora.

## Estructura

```text
src/app/        rutas del App Router
src/components/ interfaz; los tokens de diseño están en src/app/globals.css
src/lib/        datos, buscador, reglas y catálogos
prisma/         esquema, migraciones y datos semilla
scripts/        ingestas y verificación
tests/          pruebas con node --test
```

Hecho por [Anthoni Rivera](https://github.com/anthoniriv), OniLabs.
