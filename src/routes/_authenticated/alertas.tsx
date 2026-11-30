import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { EstadoAlertaBadge, SeveridadBadge } from "@/components/app/EstadoBadge";
import { PageHeader, RouteError } from "@/components/app/RouteError";
import { ESTADOS_ALERTA, alertasQuery, formatearFechaHora } from "@/lib/monitoreo";
import { Recomendacion } from "@/components/app/Recomendacion";
import { EstadoVacio } from "@/components/app/EstadoVacio";
import { cn } from "@/lib/utils";
import { recomendacionCuidador } from "@/lib/seguimiento";

type Estado = (typeof ESTADOS_ALERTA)[number];

export const Route = createFileRoute("/_authenticated/alertas")({
  head: () => ({
    meta: [
      { title: "Alertas — Monitoreo de la ternerera" },
      { name: "description", content: "Alertas de temperatura, humedad y pH de los corrales, con opción de reconocerlas." },
      { property: "og:title", content: "Alertas — Monitoreo de la ternerera" },
      { property: "og:description", content: "Revisa y reconoce las alertas de los corrales." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { estado?: Estado | undefined } => ({
    estado: ESTADOS_ALERTA.includes(s["estado"] as Estado) ? (s["estado"] as Estado) : undefined,
  }),
  loaderDeps: ({ search }) => ({ estado: search.estado }),
  loader: ({ context: { queryClient }, deps }) => queryClient.ensureQueryData(alertasQuery(deps["estado"])),
  errorComponent: RouteError,
  component: Alertas,
});

function Alertas() {
  const { estado } = Route.useSearch();
  const { perfil } = Route.useRouteContext();
  const navigate = useNavigate({ from: "/alertas" });
  const queryClient = useQueryClient();
  const { data: alertas } = useSuspenseQuery(alertasQuery(estado));

  const reconocer = useMutation({
    mutationFn: async (id: string) => {
      if (!perfil) throw new Error("No tienes un perfil activo.");
      const { data, error } = await supabase
        .from("alertas")
        .update({ estado: "Reconocida", reconocida_por: perfil.id, fecha_reconocimiento: new Date().toISOString() })
        .eq("id", id)
        .eq("estado", "Activa")
        .select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("La alerta ya no está activa o no tienes permiso.");
    },
    onSuccess: () => {
      toast.success("Alerta reconocida");
      queryClient.invalidateQueries({ queryKey: ["alertas"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const filtros: (Estado | undefined)[] = [undefined, ...ESTADOS_ALERTA];

  return (
    <div>
      <PageHeader titulo="Alertas" descripcion="Generadas por la base de datos cuando una medición sale de rango." />

      <div role="tablist" aria-label="Filtrar por estado" className="mb-4 flex flex-wrap gap-2">
        {filtros.map((f) => (
          <Button
            key={f ?? "todas"}
            role="tab"
            aria-selected={estado === f}
            onClick={() => navigate({ search: { estado: f } })}
            className={cn(
              "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
              estado === f ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
            )}
          >
            {f ?? "Todas"}
          </Button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border bg-card">
        {alertas.length === 0 && <EstadoVacio mensaje="No hay alertas con este filtro. Todo tranquilo por aquí." />}
        <ul className="divide-y">
          {alertas.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <SeveridadBadge severidad={a.severidad} />
                  <EstadoAlertaBadge estado={a.estado} />
                  <span className="text-xs text-muted-foreground">{formatearFechaHora(a.fecha_deteccion)}</span>
                </div>
                <p className="text-sm font-semibold text-primary">{a.corral}</p>
                <p className="font-medium">{a.mensaje}</p>
                <Recomendacion texto={recomendacionCuidador(a.variable, a.valor, a.recomendacion)} />
                {a.estado !== "Activa" && a.reconocida_por && (
                  <p className="text-xs text-muted-foreground">
                    Reconocida por {a.reconocida_por} el {formatearFechaHora(a.fecha_reconocimiento)}
                  </p>
                )}
              </div>
              {a.estado === "Activa" && a.id && (
                <Button
                  variant="outline"
                  className="shrink-0"
                  disabled={reconocer.isPending && reconocer.variables === a.id}
                  onClick={() => { if (a.id) reconocer.mutate(a.id); }}
                >
                  {reconocer.isPending && reconocer.variables === a.id ? <Loader2 className="animate-spin" /> : <Check />}
                  Reconocer
                </Button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
