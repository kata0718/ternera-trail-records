import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Loader2, Send, Thermometer } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, RouteError } from "@/components/app/RouteError";
import { VARIABLES, corralesQuery } from "@/lib/monitoreo";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { cambiarSimulacion, simuladorEstadoQuery } from "@/lib/seguimiento";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/_admin/simulador")({
  head: () => ({
    meta: [
      { title: "Simulador — Monitoreo de la ternerera" },
      { name: "description", content: "Envía mediciones de prueba a los corrales para revisar estados y alertas." },
      { property: "og:title", content: "Simulador — Monitoreo de la ternerera" },
      { property: "og:description", content: "Envía rondas y mediciones de prueba." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(corralesQuery),
  errorComponent: RouteError,
  component: Simulador,
});

interface Resultado {
  id: number;
  ok: boolean;
  texto: string;
  hora: string;
}

type Accion =
  | { tipo: "ronda"; anomalias: number }
  | { tipo: "medicion"; corral: string; variable: string; valor: number };

function Simulador() {
  const { data: corrales } = useSuspenseQuery(corralesQuery);
  const queryClient = useQueryClient();
  const automatico = useQuery(simuladorEstadoQuery);
  const cambiar = useMutation({ mutationFn: cambiarSimulacion,
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["simulador-estado"] }); toast.success("Simulación automática actualizada"); },
    onError: (e) => toast.error(e.message),
  });
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [corral, setCorral] = useState(corrales[0]?.nombre ?? "");
  const [variable, setVariable] = useState<string>(VARIABLES[0]);
  const [valor, setValor] = useState("");

  const agregar = (ok: boolean, texto: string) =>
    setResultados((r) => [
      { id: Date.now(), ok, texto, hora: new Date().toLocaleTimeString("es-CL", { timeZone: "America/Santiago" }) },
      ...r,
    ]);

  const enviar = useMutation({
    mutationFn: async (a: Accion) => {
      const { data, error } =
        a.tipo === "ronda"
          ? await supabase.rpc("simular_ronda", { p_anomalias: a.anomalias })
          : await supabase.rpc("simular_medicion", { p_corral: a.corral, p_variable: a.variable, p_valor: a.valor });
      if (error) throw new Error(error.message);
      return String(data);
    },
    onSuccess: (texto) => {
      agregar(true, texto);
      queryClient.invalidateQueries();
    },
    onError: (e) => agregar(false, e.message),
  });

  function enviarMedicion(e: FormEvent) {
    e.preventDefault();
    const n = Number(valor.replace(",", "."));
    if (valor === "" || !Number.isFinite(n)) {
      agregar(false, "Escribe un valor numérico.");
      return;
    }
    enviar.mutate({ tipo: "medicion", corral, variable, valor: n });
  }

  const pendiente = (a: Accion) =>
    enviar.isPending && JSON.stringify(enviar.variables) === JSON.stringify(a);
  const ronda0: Accion = { tipo: "ronda", anomalias: 0 };
  const ronda2: Accion = { tipo: "ronda", anomalias: 2 };

  return (
    <div>
      <PageHeader titulo="Simulador" descripcion="Envía mediciones de prueba. La base de datos calcula el estado y crea las alertas." />

      <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-5 shadow-field">
        <div><h2 className="text-xl">Simulación automática</h2><p className="mt-1 text-sm text-muted-foreground">Genera mediciones aleatorias cada minuto</p>
        <p className="mt-2 text-xs text-muted-foreground" role="status">{automatico.isPending ? "Consultando estado…" : automatico.error ? automatico.error.message : automatico.data ? "Activa" : "Detenida"}</p></div>
        <Switch aria-label="Simulación automática" checked={automatico.data === true} disabled={automatico.isPending || automatico.isError || cambiar.isPending} onCheckedChange={v => cambiar.mutate(v)} />
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="rounded-lg border bg-card p-5">
            <h2 className="text-lg font-bold">Rondas completas</h2>
            <p className="mt-1 text-sm text-muted-foreground">Una medición de cada variable en los 15 corrales.</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button disabled={enviar.isPending} onClick={() => enviar.mutate(ronda0)}>
                {pendiente(ronda0) ? <Loader2 className="animate-spin" /> : <Send />} Enviar ronda
              </Button>
              <Button variant="outline" disabled={enviar.isPending} onClick={() => enviar.mutate(ronda2)}>
                {pendiente(ronda2) ? <Loader2 className="animate-spin" /> : <Thermometer />} Enviar ronda con 2 corrales
                con temperatura alta
              </Button>
            </div>
          </section>

          <section className="rounded-lg border bg-card p-5">
            <h2 className="text-lg font-bold">Medición individual</h2>
            <form onSubmit={enviarMedicion} className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Corral</Label>
                <Select value={corral} onValueChange={setCorral}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {corrales.map((c) => (
                      <SelectItem key={c.id} value={c.nombre}>
                        {c.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Variable</Label>
                <Select value={variable} onValueChange={setVariable}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VARIABLES.map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="valor">Valor</Label>
                <Input id="valor" inputMode="decimal" placeholder="Ej: 29,5" value={valor} onChange={(e) => setValor(e.target.value)} />
              </div>
              <div className="sm:col-span-3">
                <Button type="submit" disabled={enviar.isPending}>
                  {enviar.isPending && enviar.variables?.tipo === "medicion" ? <Loader2 className="animate-spin" /> : <Send />}
                  Enviar medición
                </Button>
              </div>
            </form>
          </section>
        </div>

        <section className="rounded-lg border bg-card p-5" aria-live="polite">
          <h2 className="text-lg font-bold">Respuesta de la base de datos</h2>
          {resultados.length === 0 && <p className="mt-2 text-sm text-muted-foreground">Aún no has enviado nada.</p>}
          <ul className="mt-3 space-y-2">
            {resultados.map((r) => (
              <li
                key={r.id}
                className={cn(
                  "rounded-md border p-3 text-sm",
                  r.ok ? "bg-muted" : "border-rojo/30 bg-rojo-soft text-rojo-fg",
                )}
              >
                <p className="text-xs font-semibold">
                  {r.hora} · {r.ok ? "Correcto" : "Error"}
                </p>
                <p className="mt-1 break-words font-mono text-xs sm:text-sm">{r.texto}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
