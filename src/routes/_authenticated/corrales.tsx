import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { EstadoMedicionBadge } from "@/components/app/EstadoBadge";
import { PageHeader, RouteError } from "@/components/app/RouteError";
import {
  VARIABLES,
  corralesQuery,
  formatearFechaHora,
  formatearNumero,
  formatearUnidad,
  ternerosQuery,
  ultimaLecturaQuery,
} from "@/lib/monitoreo";

export const Route = createFileRoute("/_authenticated/corrales")({
  head: () => ({
    meta: [
      { title: "Corrales — Monitoreo de la ternerera" },
      { name: "description", content: "Última lectura de temperatura, humedad y pH de cada corral con su estado." },
      { property: "og:title", content: "Corrales — Monitoreo de la ternerera" },
      { property: "og:description", content: "Última lectura y estado de los 15 corrales." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(corralesQuery),
      queryClient.ensureQueryData(ultimaLecturaQuery),
      queryClient.ensureQueryData(ternerosQuery),
    ]),
  errorComponent: RouteError,
  component: Corrales,
});

function Corrales() {
  const { data: corrales } = useSuspenseQuery(corralesQuery);
  const { data: lecturas } = useSuspenseQuery(ultimaLecturaQuery);
  const { data: terneros } = useSuspenseQuery(ternerosQuery);

  return (
    <div>
      <PageHeader titulo="Corrales" descripcion="Último valor registrado de cada variable. Se actualiza cada 30 segundos." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {corrales.map((c) => {
          const propias = lecturas.filter((l) => l.id_corral === c.id);
          const ultima = propias.reduce<string | null>(
            (max, l) => (l.fecha_hora && (!max || l.fecha_hora > max) ? l.fecha_hora : max),
            null,
          );
          const enCorral = terneros.filter((t) => t.id_corral_actual === c.id);
          return (
            <article key={c.id} className="rounded-lg border bg-card p-5">
              <header className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold">{c.nombre}</h2>
                  <p className="text-xs text-muted-foreground">
                    {enCorral.length} de {c.capacidad} terneros
                    {enCorral.length > 0 && ` · ${enCorral.map((t) => t.caravana).join(", ")}`}
                  </p>
                </div>
                {!c.activo && (
                  <span className="rounded-full border bg-muted px-2 py-0.5 text-xs text-muted-foreground">Inactivo</span>
                )}
              </header>
              <dl className="mt-4 divide-y">
                {VARIABLES.map((v) => {
                  const l = propias.find((x) => x.variable === v);
                  return (
                    <div key={v} className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-sm text-muted-foreground">{v}</dt>
                      <dd className="flex items-center gap-2">
                        <span className="tabular text-sm font-semibold">
                          {l ? `${formatearNumero(l.valor, 2)}${formatearUnidad(l.unidad_medida)}` : "—"}
                        </span>
                        <EstadoMedicionBadge estado={l?.estado} />
                      </dd>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-2 text-xs text-muted-foreground">Última lectura: {formatearFechaHora(ultima)}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
