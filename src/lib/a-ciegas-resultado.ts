// Aparte de a-ciegas.ts, que arrastra los 5 MB de planes: esto corre en el navegador.
import type { OpcionCiega, Ronda } from "./a-ciegas";

export interface MasMarcado {
  candidato: OpcionCiega["candidato"];
  veces: number;
}

/** De quién fueron más propuestas marcadas; null si nadie se repitió o hay empate. */
export function masMarcado(rondas: Ronda[], elegidas: number[]): MasMarcado | null {
  const porPersona = new Map<string, MasMarcado>();
  rondas.forEach((ronda, i) => {
    const { candidato } = ronda.opciones[elegidas[i]];
    porPersona.set(candidato.slug, { candidato, veces: (porPersona.get(candidato.slug)?.veces ?? 0) + 1 });
  });
  const [primero, segundo] = [...porPersona.values()].sort((a, b) => b.veces - a.veces);
  return primero && primero.veces > 1 && primero.veces !== segundo?.veces ? primero : null;
}
