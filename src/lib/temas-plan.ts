/** Las cuatro dimensiones del plan de gobierno del JNE. */
export const TEMAS_PLAN: Record<string, string> = {
  SOCIAL: "Social",
  ECONOMICA: "Economía",
  AMBIENTAL: "Ambiente",
  INSTITUCIONAL: "Gestión",
};

/**
 * Hay planes cuya meta es solo una cifra ("228.49"): sin su indicador no dice
 * nada, así que se juntan. Las metas escritas con palabras quedan como están.
 */
export function metaLegible({ meta, indicador }: { meta: string | null; indicador: string | null }): string | null {
  if (!meta || /\p{L}{4}/u.test(meta)) return meta;
  return indicador ? `${meta} (${indicador.replace(/\.$/, "")})` : null;
}
