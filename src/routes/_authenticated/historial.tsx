import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EstadoMedicionBadge } from "@/components/app/EstadoBadge";
import { PageHeader, RouteError } from "@/components/app/RouteError";
import {
  corralesQuery,
  formatearFechaHora,
  formatearNumero,
  formatearUnidad,
  historialQuery,
  hoySantiago,
} from "@/lib/monitoreo";

export const Route = createFileRoute("/_authenticated/historial")({
  head: () => ({
    meta: [
      { title: "Historial de mediciones — Monitoreo de la ternerera" },
      { name: "description", content: "Mediciones de temperatura, humedad y pH filtradas por corral y fecha." },
      { property: "og:title", content: "Historial de mediciones — Monitoreo de la ternerera" },
      { property: "og:description", content: "Consulta las mediciones por corral y fecha." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { corral?: number | undefined; fecha?: string | undefined } => {
    const corral = Number(s["corral"]);
    const fecha = typeof s["fecha"] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s["fecha"]) ? s["fecha"] : undefined;
    return { corral: Number.isInteger(corral) && corral > 0 ? corral : undefined, fecha };
  },
  loaderDeps: ({ search }) => ({ corral: search.corral, fecha: search.fecha }),
  loader: ({ context: { queryClient }, deps }) =>
    Promise.all([
      queryClient.ensureQueryData(corralesQuery),
      queryClient.ensureQueryData(historialQuery(deps.fecha ?? hoySantiago(), deps.corral)),
    ]),
  errorComponent: RouteError,
  component: Historial,
});

function Historial() {
  const search = Route.useSearch();
  const fecha = search.fecha ?? hoySantiago();
  const navigate = useNavigate({ from: "/historial" });
  const { data: corrales } = useSuspenseQuery(corralesQuery);
  const { data: mediciones } = useSuspenseQuery(historialQuery(fecha, search.corral));

  return (
    <div>
      <PageHeader titulo="Historial de mediciones" descripcion="Horario de Chile. Se muestran hasta 500 mediciones." />

      <div className="mb-4 flex flex-wrap gap-4 rounded-lg border bg-card p-4">
        <div className="min-w-[180px] flex-1 space-y-1.5 sm:flex-none">
          <Label>Corral</Label>
          <Select
            value={search.corral ? String(search.corral) : "todos"}
            onValueChange={(v) => navigate({ search: (p) => ({ ...p, corral: v === "todos" ? undefined : Number(v) }) })}
          >
            <SelectTrigger className="sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los corrales</SelectItem>
              {corrales.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-[180px] flex-1 space-y-1.5 sm:flex-none">
          <Label htmlFor="fecha">Fecha</Label>
          <Input
            id="fecha"
            type="date"
            value={fecha}
            max={hoySantiago()}
            onChange={(e) => e.target.value && navigate({ search: (p) => ({ ...p, fecha: e.target.value }) })}
            className="sm:w-48"
          />
        </div>
        <p className="tabular self-end pb-2 text-sm text-muted-foreground">{mediciones.length} mediciones</p>
      </div>

      <div className="overflow-hidden rounded-lg border bg-card">
        {mediciones.length === 0 && <p className="p-6 text-sm text-muted-foreground">No hay mediciones para este filtro.</p>}
        {mediciones.length > 0 && (
          <>
            <div className="hidden grid-cols-[1.2fr_1fr_1.2fr_1fr_1fr] gap-4 border-b bg-muted px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid">
              <span>Fecha y hora</span>
              <span>Corral</span>
              <span>Variable</span>
              <span className="text-right">Valor</span>
              <span>Estado</span>
            </div>
            <ul className="divide-y">
              {mediciones.map((m) => {
                const tm = m.parametro?.tipo_medicion;
                return (
                  <li
                    key={m.id_medicion}
                    className="grid grid-cols-2 gap-x-4 gap-y-1 px-4 py-3 text-sm md:grid-cols-[1.2fr_1fr_1.2fr_1fr_1fr] md:items-center"
                  >
                    <span className="tabular text-muted-foreground md:text-foreground">{formatearFechaHora(m.fecha_hora)}</span>
                    <span className="text-right font-semibold md:text-left md:font-normal">{m.parametro?.corrales?.nombre}</span>
                    <span>{tm?.nombre}</span>
                    <span className="tabular text-right font-semibold">
                      {formatearNumero(m.valor, 2)}
                      {formatearUnidad(tm?.unidad_medida)}
                    </span>
                    <span className="col-span-2 md:col-span-1">
                      <EstadoMedicionBadge estado={m.estado_medicion?.nombre} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
