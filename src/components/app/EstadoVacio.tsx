import { Sprout } from "lucide-react";
export function EstadoVacio({ mensaje = "Aún no hay mediciones en este período." }: { mensaje?: string }) {
  return <div className="flex min-h-48 flex-col items-center justify-center gap-3 px-5 text-center"><Sprout className="h-10 w-10 text-primary/50" strokeWidth={1} /><p className="max-w-sm text-sm text-muted-foreground">{mensaje}</p></div>;
}
export function CargandoCampo() { return <div className="space-y-5 p-6" aria-label="Cargando datos"><p className="flex items-center gap-2 font-display text-xl text-primary"><Sprout className="h-5 w-5" />Revisando la ternerera…</p>{[1,2,3].map(n => <div key={n} className="h-24 animate-pulse rounded-lg bg-muted" />)}</div>; }