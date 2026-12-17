import { NextResponse, type NextRequest } from "next/server";
import { crearLimite } from "@/lib/limite";
import { leerPedidoResumen } from "@/lib/pregunta";
import { resumirConIA } from "@/lib/resumen-ia";

export const maxDuration = 30;

// Cada pregunta distinta cuesta una llamada; repetida, la contesta la CDN una semana,
// también tras un despliegue: por eso la página agrega ?v= (VERSION_RESUMEN).
// Las fuentes van en la URL, así que sus [n] siempre coinciden.
const CACHE = "public, max-age=0, s-maxage=604800";
const SIN_CACHE = { "Cache-Control": "no-store" };

// 60 y no menos: en Perú miles de teléfonos salen a internet con la misma IP.
const permitir = crearLimite({ porVisitante: 60, total: 300, ventanaMs: 60 * 60 * 1000 });

const avisar = (error: unknown) =>
  console.error(`[IA] /api/preguntar/resumen: ${error instanceof Error ? error.message : error}`);

/** Texto plano que llega por tramos; 204 si no hay resumen que mostrar. */
export async function GET(req: NextRequest) {
  const pedido = leerPedidoResumen(req.nextUrl.searchParams);
  if (!pedido) return NextResponse.json({ error: "Pregunta no válida" }, { status: 400 });

  const visitante = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconocido";
  if (!permitir(visitante)) return new Response(null, { status: 429, headers: SIN_CACHE });

  const tramos = resumirConIA(pedido.pregunta, pedido.fuentes);
  try {
    // Espera el primer tramo antes de responder: sin él no hay nada que guardar en caché.
    const primero = await tramos.next();
    if (primero.done) return new Response(null, { status: 204, headers: SIN_CACHE });

    const cuerpo = new ReadableStream<string>({
      start: (control) => control.enqueue(primero.value),
      async pull(control) {
        try {
          const { done, value } = await tramos.next();
          if (done) control.close();
          else control.enqueue(value);
        } catch (error) {
          // Cortar la respuesta evita que la CDN guarde un resumen a medias.
          avisar(error);
          control.error(error);
        }
      },
      cancel: () => void tramos.return(undefined),
    }).pipeThrough(new TextEncoderStream());
    return new Response(cuerpo, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": CACHE } });
  } catch (error) {
    avisar(error);
    return new Response(null, { status: 502, headers: SIN_CACHE });
  }
}
