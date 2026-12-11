import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Copy, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageHeader, RouteError } from "@/components/app/RouteError";
import { corralesRangosQuery } from "@/lib/monitoreo";
import {
  VARIABLES_CORRAL,
  calcularZonas,
  formatearValor,
  leerNumero,
  textoZonas,
  validarCorral,
  type CampoCorral,
  type ValoresCorral,
} from "@/lib/rangos-corral";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/_admin/parametros")({
  head: () => ({
    meta: [
      { title: "Parámetros — Monitoreo de la ternerera" },
      { name: "description", content: "Valor ideal y rango de temperatura, humedad y pH de cada corral." },
      { property: "og:title", content: "Parámetros — Monitoreo de la ternerera" },
      { property: "og:description", content: "Edita el ideal y el rango de cada variable por corral." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(corralesRangosQuery),
  errorComponent: RouteError,
  component: Parametros,
});

type Corral = Awaited<ReturnType<NonNullable<typeof corralesRangosQuery.queryFn>>>[number];
type Textos = Record<CampoCorral, string>;

const CAMPOS: CampoCorral[] = VARIABLES_CORRAL.flatMap((v) => [v.ideal, v.rango]);

function textosDe(c: Corral): Textos {
  return Object.fromEntries(
    CAMPOS.map((k) => [k, c[k] === null || c[k] === undefined ? "" : formatearValor(Number(c[k]))]),
  ) as Textos;
}

function Parametros() {
  const { data: corrales } = useSuspenseQuery(corralesRangosQuery);
  const [abiertoId, setAbiertoId] = useState(corrales[0]?.id ?? 0);
  const abierto = corrales.find((c) => c.id === abiertoId) ?? corrales[0];

  return (
    <div>
      <PageHeader titulo="Parámetros" descripcion="Valor ideal y rango de cada variable, por corral." />

      <div role="tablist" aria-label="Corral" className="mb-4 flex flex-wrap gap-2">
        {corrales.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={c.id === abierto?.id}
            onClick={() => setAbiertoId(c.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              c.id === abierto?.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
            )}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {abierto && <EditorCorral key={abierto.id} corral={abierto} todos={corrales} />}
    </div>
  );
}

function EditorCorral({ corral, todos }: { corral: Corral; todos: Corral[] }) {
  const queryClient = useQueryClient();
  const [textos, setTextos] = useState<Textos>(() => textosDe(corral));
  const [errores, setErrores] = useState<Partial<Record<CampoCorral, string>>>({});
  const [confirmar, setConfirmar] = useState(false);

  const original = textosDe(corral);
  const hayCambios = CAMPOS.some((k) => leerNumero(textos[k]) !== leerNumero(original[k]));

  function validar(): ValoresCorral | null {
    const r = validarCorral(textos);
    if (!r.ok) {
      setErrores(r.errores);
      toast.error(Object.values(r.errores)[0] ?? "Revisa los valores.");
      return null;
    }
    setErrores({});
    return r.valores;
  }

  const guardar = useMutation({
    mutationFn: async ({ valores, ids }: { valores: ValoresCorral; ids: number[] }) => {
      const { data, error } = await supabase.from("corrales").update(valores).in("id", ids).select("id");
      if (error) throw new Error(error.message);
      if ((data?.length ?? 0) < ids.length) throw new Error("No tienes permiso para editar los corrales.");
      return ids.length;
    },
    onSuccess: async (n) => {
      toast.success(n === 1 ? `${corral.nombre}: valores guardados` : `Valores aplicados a los ${n} corrales`);
      await queryClient.invalidateQueries({ queryKey: ["corrales"] });
    },
    onError: (e) => toast.error(e.message),
  });

  function guardarEste() {
    const valores = validar();
    if (valores) guardar.mutate({ valores, ids: [corral.id] });
  }

  function pedirAplicarTodos() {
    if (validar()) setConfirmar(true);
  }

  function aplicarTodos() {
    const valores = validar();
    setConfirmar(false);
    if (valores) guardar.mutate({ valores, ids: todos.map((c) => c.id) });
  }

  return (
    <section className="rounded-lg border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{corral.nombre}</h2>
        {hayCambios && <span className="text-xs font-medium text-amarillo-fg">Cambios sin guardar</span>}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {VARIABLES_CORRAL.map((v) => {
          const ideal = leerNumero(textos[v.ideal]);
          const rango = leerNumero(textos[v.rango]);
          const zonas = ideal !== null && rango !== null && rango >= 0 ? calcularZonas(ideal, rango) : null;
          return (
            <div key={v.clave} className="rounded-md border p-4">
              <h3 className="font-semibold">
                {v.nombre} <span className="font-normal text-muted-foreground">({v.unidad})</span>
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {([
                  [v.ideal, "Ideal"],
                  [v.rango, "Rango (±)"],
                ] as const).map(([campo, etiqueta]) => (
                  <div key={campo} className="space-y-1.5">
                    <Label htmlFor={`corral-${corral.id}-${campo}`}>{etiqueta}</Label>
                    <Input
                      id={`corral-${corral.id}-${campo}`}
                      inputMode="decimal"
                      value={textos[campo]}
                      aria-invalid={!!errores[campo]}
                      onChange={(e) => setTextos((t) => ({ ...t, [campo]: e.target.value }))}
                      className={cn("tabular", errores[campo] && "border-destructive")}
                    />
                  </div>
                ))}
              </div>
              {(errores[v.ideal] || errores[v.rango]) && (
                <p className="mt-2 text-xs text-destructive">{errores[v.ideal] ?? errores[v.rango]}</p>
              )}

              <div className="mt-4 rounded-md bg-muted p-3 text-sm" aria-live="polite">
                {zonas ? (
                  <>
                    <p className="tabular font-semibold">
                      Límites: de {formatearValor(zonas.x)} a {formatearValor(zonas.y)} {v.unidad}
                    </p>
                    <BarraZonas />
                    <p className="tabular mt-2 text-muted-foreground">{textoZonas(zonas)}</p>
                  </>
                ) : (
                  <p className="text-muted-foreground">Escribe el ideal y el rango para ver los límites.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {hayCambios && (
          <Button
            variant="ghost"
            onClick={() => {
              setTextos(original);
              setErrores({});
            }}
          >
            Deshacer
          </Button>
        )}
        <Button variant="outline" disabled={guardar.isPending} onClick={pedirAplicarTodos}>
          <Copy /> Aplicar a todos los corrales
        </Button>
        <Button disabled={!hayCambios || guardar.isPending} onClick={guardarEste}>
          {guardar.isPending ? <Loader2 className="animate-spin" /> : <Save />} Guardar
        </Button>
      </div>

      <AlertDialog open={confirmar} onOpenChange={setConfirmar}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Aplicar a todos los corrales?</AlertDialogTitle>
            <AlertDialogDescription>
              Los 6 valores de {corral.nombre} se copiarán a los {todos.length} corrales, reemplazando los que tienen
              ahora.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={aplicarTodos}>Aplicar a todos</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

/** Franja con las 5 zonas, proporcional al 40 % de advertencia a cada lado. */
function BarraZonas() {
  return (
    <div className="mt-2 flex h-6 overflow-hidden rounded text-[10px] font-semibold" aria-hidden>
      <span className="grid w-[12%] place-items-center bg-rojo-soft text-rojo-fg">Rojo</span>
      <span className="grid w-[19%] place-items-center bg-amarillo-soft text-amarillo-fg">Amar.</span>
      <span className="grid flex-1 place-items-center bg-verde-soft text-verde-fg">Verde</span>
      <span className="grid w-[19%] place-items-center bg-amarillo-soft text-amarillo-fg">Amar.</span>
      <span className="grid w-[12%] place-items-center bg-rojo-soft text-rojo-fg">Rojo</span>
    </div>
  );
}
