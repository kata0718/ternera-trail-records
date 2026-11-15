import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, RouteError } from "@/components/app/RouteError";
import { corralesQuery, parametrosQuery } from "@/lib/monitoreo";

export const Route = createFileRoute("/_authenticated/_admin/parametros")({
  head: () => ({
    meta: [
      { title: "Parámetros — Monitoreo de la ternerera" },
      { name: "description", content: "Rangos mínimo y máximo de temperatura, humedad y pH por corral." },
      { property: "og:title", content: "Parámetros — Monitoreo de la ternerera" },
      { property: "og:description", content: "Edita los rangos permitidos de cada corral." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([queryClient.ensureQueryData(parametrosQuery), queryClient.ensureQueryData(corralesQuery)]),
  errorComponent: RouteError,
  component: Parametros,
});

type Valores = Record<number, { min: string; max: string }>;

function Parametros() {
  const { data: parametros } = useSuspenseQuery(parametrosQuery);
  const { data: corrales } = useSuspenseQuery(corralesQuery);

  return (
    <div>
      <PageHeader
        titulo="Parámetros"
        descripcion="Rango normal de cada variable por corral. La base de datos usa estos valores para calcular el estado."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {corrales.map((c) => (
          <TarjetaCorral key={c.id} nombre={c.nombre} filas={parametros.filter((p) => p.id_corral === c.id)} />
        ))}
      </div>
    </div>
  );
}

function TarjetaCorral({
  nombre,
  filas,
}: {
  nombre: string;
  filas: ReturnType<typeof useSuspenseQuery<Awaited<ReturnType<NonNullable<typeof parametrosQuery.queryFn>>>>>["data"];
}) {
  const queryClient = useQueryClient();
  const inicial = (): Valores =>
    Object.fromEntries(filas.map((f) => [f.id_parametro, { min: String(f.valor_minimo), max: String(f.valor_maximo) }]));
  const [valores, setValores] = useState<Valores>(inicial);

  const cambiados = filas.filter((f) => {
    const v = valores[f.id_parametro];
    return v && (Number(v.min) !== Number(f.valor_minimo) || Number(v.max) !== Number(f.valor_maximo));
  });

  const guardar = useMutation({
    mutationFn: async () => {
      for (const f of cambiados) {
        const v = valores[f.id_parametro]!;
        const min = Number(v.min.replace(",", "."));
        const max = Number(v.max.replace(",", "."));
        if (!Number.isFinite(min) || !Number.isFinite(max) || v.min === "" || v.max === "")
          throw new Error(`${f.tipo_medicion?.nombre}: escribe valores numéricos.`);
        if (min >= max) throw new Error(`${f.tipo_medicion?.nombre}: el mínimo debe ser menor que el máximo.`);
        const { data, error } = await supabase
          .from("parametro")
          .update({ valor_minimo: min, valor_maximo: max })
          .eq("id_parametro", f.id_parametro)
          .select("id_parametro");
        if (error) throw new Error(error.message);
        if (!data?.length) throw new Error("No tienes permiso para editar parámetros.");
      }
    },
    onSuccess: async () => {
      toast.success(`${nombre}: parámetros guardados`);
      await queryClient.invalidateQueries({ queryKey: ["parametros"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <article className="rounded-lg border bg-card p-5">
      <h2 className="text-lg font-bold">{nombre}</h2>
      <div className="mt-3 grid grid-cols-[1fr_5.5rem_5.5rem] items-center gap-x-2 gap-y-2 text-sm">
        <span />
        <span className="text-xs font-semibold text-muted-foreground">Mínimo</span>
        <span className="text-xs font-semibold text-muted-foreground">Máximo</span>
        {filas.map((f) => {
          const v = valores[f.id_parametro] ?? { min: "", max: "" };
          const etiqueta = `${f.tipo_medicion?.nombre} (${f.tipo_medicion?.unidad_medida})`;
          return (
            <div key={f.id_parametro} className="contents">
              <span className="text-muted-foreground">{etiqueta}</span>
              <Input
                inputMode="decimal"
                aria-label={`${nombre} ${etiqueta} mínimo`}
                value={v.min}
                onChange={(e) => setValores((s) => ({ ...s, [f.id_parametro]: { ...v, min: e.target.value } }))}
                className="tabular h-8"
              />
              <Input
                inputMode="decimal"
                aria-label={`${nombre} ${etiqueta} máximo`}
                value={v.max}
                onChange={(e) => setValores((s) => ({ ...s, [f.id_parametro]: { ...v, max: e.target.value } }))}
                className="tabular h-8"
              />
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        {cambiados.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setValores(inicial())}>
            Deshacer
          </Button>
        )}
        <Button size="sm" disabled={cambiados.length === 0 || guardar.isPending} onClick={() => guardar.mutate()}>
          {guardar.isPending ? <Loader2 className="animate-spin" /> : <Save />} Guardar
        </Button>
      </div>
    </article>
  );
}
