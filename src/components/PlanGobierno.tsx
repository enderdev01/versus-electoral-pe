import type { PlanGobiernoView } from "@/lib/planes-gobierno";
import { TEMAS_PLAN } from "@/lib/temas-plan";

export function PlanGobierno({ plan, initialDimension }: { plan: PlanGobiernoView; initialDimension?: string }) {
  return (
    <div>
      {Object.entries(TEMAS_PLAN).map(([id, tema]) => {
        const propuestas = plan.propuestas.filter((p) => p.dimension === id);
        if (propuestas.length === 0) return null;

        return (
          <details key={id} open={id === initialDimension ? true : undefined} className="group border-t border-linea">
            <summary className="flex min-h-14 items-center justify-between gap-3 py-3">
              <h3 className="text-lg font-bold">
                {tema} <span className="font-medium text-tinta-2">({propuestas.length})</span>
              </h3>
              <svg viewBox="0 0 24 24" className="size-5 shrink-0 transition-transform duration-150 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <ul className="pb-4">
              {propuestas.map((p) => (
                <li key={p.jneId} className="border-t border-linea py-4 *:max-w-3xl">
                  <p className="font-semibold leading-snug">{p.objetivo}</p>
                  <dl className="mt-2 space-y-1.5 text-tinta-2">
                    {p.meta && (
                      <div>
                        <dt className="inline font-semibold">Meta: </dt>
                        <dd className="inline">{p.meta}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="inline font-semibold">Problema: </dt>
                      <dd className="inline">{p.problema}</dd>
                    </div>
                    {p.indicador && (
                      <div>
                        <dt className="inline font-semibold">Se mide con: </dt>
                        <dd className="inline">{p.indicador}</dd>
                      </div>
                    )}
                  </dl>
                </li>
              ))}
            </ul>
          </details>
        );
      })}

      {plan.propuestas.length === 0 && (
        <p className="py-4 text-tinta-2">El JNE registra el plan, pero no publica propuestas en su resumen.</p>
      )}

      <p className="flex flex-wrap items-center gap-x-5 border-t border-linea pt-2 text-sm">
        <span className="text-tinta-2">JNE, expediente {plan.expediente}</span>
        {plan.pdfUrl && (
          <a href={plan.pdfUrl} target="_blank" rel="noopener noreferrer" className="enlace inline-flex min-h-11 items-center">Plan completo (PDF)</a>
        )}
        <a
          href={`https://plataformahistorico.jne.gob.pe/Candidato/GetPlanGobiernoById/${plan.jneId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="enlace inline-flex min-h-11 items-center"
        >
          Datos oficiales
        </a>
      </p>
    </div>
  );
}
