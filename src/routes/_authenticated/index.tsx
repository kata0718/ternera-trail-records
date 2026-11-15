import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Droplets, FlaskConical, Thermometer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EstadoMedicionBadge, SeveridadBadge } from "@/components/app/EstadoBadge";
import { PageHeader, RouteError } from "@/components/app/RouteError";
import {
  alertasActivasQuery,
  catalogoCorralesQuery,
  corralesQuery,
  formatearFechaHora,
  formatearNumero,
  formatearUnidad,
  resumenDiaQuery,
} from "@/lib/monitoreo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Monitoreo de la ternerera" },
      { name: "description", content: "Promedios del día, alertas activas y estado de los corrales del Fundo San Carlos." },
      { property: "og:title", content: "Dashboard — Monitoreo de la ternerera" },
      { property: "og:description", content: "Promedios del día, alertas activas y estado de los corrales." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(resumenDiaQuery),
      queryClient.ensureQueryData(catalogoCorralesQuery),
      queryClient.ensureQueryData(alertasActivasQuery),
      queryClient.ensureQueryData(corralesQuery),
    ]),
  errorComponent: RouteError,
  component: Dashboard,
});

const iconos = { Temperatura: Thermometer, Humedad: Droplets, "pH del agua": FlaskConical } as const;

function Dashboard() {
  const { data: resumen } = useSuspenseQuery(resumenDiaQuery);
  const { data: catalogo } = useSuspenseQuery(catalogoCorralesQuery);
  const { data: alertas } = useSuspenseQuery(alertasActivasQuery);
  const { data: corrales } = useSuspenseQuery(corralesQuery);

  const porNombre = new Map(catalogo.map((c) => [c.corral, c]));
  const conteo = { Verde: 0, Amarillo: 0, Rojo: 0, "Sin datos": 0 };
  corrales.forEach((c) => {
    const e = porNombre.get(c.nombre)?.estado_general as keyof typeof conteo | undefined;
    conteo[e && e in conteo ? e : "Sin datos"]++;
  });

  return (
    <div className="space-y-8">
      <PageHeader titulo="Dashboard" descripcion="Se actualiza automáticamente cada 30 segundos." />

      <section aria-labelledby="resumen" className="space-y-3">
        <h2 id="resumen" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Promedio del día
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {(["Temperatura", "Humedad", "pH del agua"] as const).map((v) => {
            const r = resumen.find((x) => x.variable === v);
            const Icono = iconos[v];
            return (
              <div key={v} className="rounded-lg border bg-card p-5">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Icono className="h-4 w-4 text-primary" /> {v}
                </div>
                <p className="tabular mt-2 text-3xl font-bold">
                  {r ? `${formatearNumero(r.promedio)}${formatearUnidad(r.unidad_medida)}` : "—"}
                </p>
                <p className="tabular mt-1 text-xs text-muted-foreground">
                  {r
                    ? `Mín. ${formatearNumero(r.minimo, 2)} · Máx. ${formatearNumero(r.maximo, 2)}`
                    : "Sin mediciones hoy"}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-5">
        <section aria-labelledby="estado-corrales" className="rounded-lg border bg-card p-5 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="estado-corrales" className="text-lg font-bold">Estado de los corrales</h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <Conteo etiqueta="Verde" n={conteo.Verde} />
              <Conteo etiqueta="Amarillo" n={conteo.Amarillo} />
              <Conteo etiqueta="Rojo" n={conteo.Rojo} />
              {conteo["Sin datos"] > 0 && <Conteo etiqueta="Sin datos" n={conteo["Sin datos"]} />}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            {corrales.map((c) => {
              const e = porNombre.get(c.nombre)?.estado_general;
              return (
                <Link
                  key={c.id}
                  to="/corrales"
                  className={cn(
                    "rounded-md border p-3 transition-colors hover:border-primary",
                    e === "Rojo" && "border-rojo/40 bg-rojo-soft",
                    e === "Amarillo" && "border-amarillo/60 bg-amarillo-soft",
                    e === "Verde" && "bg-card",
                  )}
                >
                  <p className="text-sm font-semibold">{c.nombre}</p>
                  <EstadoMedicionBadge estado={e} className="mt-1.5" />
                </Link>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="alertas-activas" className="rounded-lg border bg-card p-5 xl:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 id="alertas-activas" className="text-lg font-bold">
              Alertas activas <span className="tabular text-muted-foreground">({alertas.length})</span>
            </h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/alertas" search={{ estado: "Activa" }}>
                Ver todas <ArrowRight />
              </Link>
            </Button>
          </div>
          <ul className="mt-4 space-y-2">
            {alertas.length === 0 && <li className="text-sm text-muted-foreground">No hay alertas activas.</li>}
            {alertas.slice(0, 6).map((a) => (
              <li key={a.id} className="rounded-md border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{a.corral}</span>
                  <SeveridadBadge severidad={a.severidad} />
                </div>
                <p className="tabular mt-1 text-sm">
                  {a.variable === "ph" ? "pH" : a.variable && a.variable[0]!.toUpperCase() + a.variable.slice(1)}:{" "}
                  {formatearNumero(a.valor, 2)}
                  {formatearUnidad(a.unidad)}
                  {a.descripcion_rango && <span className="text-muted-foreground"> · rango {a.descripcion_rango}</span>}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{formatearFechaHora(a.fecha_deteccion)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Conteo({ etiqueta, n }: { etiqueta: string; n: number }) {
  return (
    <span className="tabular inline-flex items-center gap-1.5">
      <EstadoMedicionBadge estado={etiqueta === "Sin datos" ? null : etiqueta} />
      <span className="font-semibold">{n}</span>
    </span>
  );
}
