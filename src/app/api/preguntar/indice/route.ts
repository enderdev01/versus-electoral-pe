import { indiceJson } from "@/lib/buscar-propuestas";

// Lee la petición, así que se calcula al pedirlo y lo guardan la CDN y el navegador.
export const dynamic = "force-dynamic";

/** Todas las propuestas en un solo archivo, para buscar sin red. Su dirección lleva la versión: ver urlIndice. */
export function GET() {
  return new Response(indiceJson(), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
