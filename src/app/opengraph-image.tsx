import { imagenSocial, TAMANO_SOCIAL } from "@/lib/imagen-social";

export const alt = "Versus Electoral: las promesas de tu alcalde, con una casilla para cada una";
export const size = TAMANO_SOCIAL;
export const contentType = "image/png";

export default function Image() {
  return imagenSocial({
    titulo: "Ya votaste. Ahora mira si cumplen.",
    bajada: "Elige tu distrito y sigue cada promesa.",
    filas: ["Quién gobierna tu distrito desde 2027", "Qué prometió en su plan oficial", "Qué cumple, con pruebas"],
  });
}
