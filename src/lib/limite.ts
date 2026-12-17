/**
 * Freno de gasto para la ruta que llama a la IA.
 * shortcut: cuenta en la memoria de cada instancia, no entre instancias; pasar a
 * un contador compartido si el gasto real se acerca al presupuesto.
 */
export function crearLimite({ porVisitante, total, ventanaMs }: { porVisitante: number; total: number; ventanaMs: number }) {
  let inicio = 0;
  let usados = 0;
  let visitantes = new Map<string, number>();

  return function permitir(visitante: string, ahora: number = Date.now()): boolean {
    if (ahora - inicio >= ventanaMs) {
      inicio = ahora;
      usados = 0;
      visitantes = new Map();
    }
    const propios = visitantes.get(visitante) ?? 0;
    if (usados >= total || propios >= porVisitante) return false;
    usados += 1;
    visitantes.set(visitante, propios + 1);
    return true;
  };
}
