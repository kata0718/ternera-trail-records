import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Baby, CalendarClock, Scale } from "lucide-react";
import heroImg from "@/assets/ternerera-hero.jpg";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EstadoBadge, TipoBadge } from "@/components/app/EstadoBadge";
import { diasHasta, edadEnDias, formatearFecha, gananciaDiaria } from "@/lib/ternera-data";
import { useTernera } from "@/lib/ternera-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "La Ternerera — Panel de crianza de terneros" },
      { name: "description", content: "Controla tus terneros, su crecimiento y su calendario sanitario en un solo lugar." },
      { property: "og:title", content: "La Ternerera — Panel de crianza" },
      { property: "og:description", content: "Registro de terneros, pesajes y sanidad para tu ternerera." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Panel,
});

function Panel() {
  const { terneros, registros } = useTernera();
  const enLactancia = terneros.filter((t) => t.estado === "Lactancia").length;
  const enTratamiento = terneros.filter((t) => t.estado === "En tratamiento").length;
  const gdpPromedio =
    terneros.length > 0 ? terneros.reduce((s, t) => s + gananciaDiaria(t), 0) / terneros.length : 0;

  const proximos = registros
    .filter((r) => r.proximaFecha && diasHasta(r.proximaFecha) >= -3)
    .sort((a, b) => (a.proximaFecha! < b.proximaFecha! ? -1 : 1))
    .slice(0, 5);
  const porId = new Map(terneros.map((t) => [t.id, t]));
  const recientes = [...terneros].sort((a, b) => (a.fechaNacimiento < b.fechaNacimiento ? 1 : -1)).slice(0, 4);

  return (
    <div>
      <section className="relative isolate overflow-hidden">
        <img src={heroImg} alt="Terneros en sus guacheras al atardecer" width={1600} height={912} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="mx-auto flex min-h-[420px] max-w-6xl flex-col justify-end px-4 pb-12 pt-24 sm:px-6">
          <p className="animate-rise text-sm font-semibold uppercase tracking-[0.2em] text-straw">Crianza de terneros</p>
          <h1 className="animate-rise mt-3 max-w-2xl text-4xl font-semibold leading-tight text-hero-foreground sm:text-6xl">
            Cada ternero, bien cuidado desde el primer día.
          </h1>
          <div className="animate-rise mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/terneros">Ver terneros</Link></Button>
            <Button asChild size="lg" variant="secondary"><Link to="/sanidad">Calendario sanitario</Link></Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat icon={<Baby />} label="Terneros" value={terneros.length} />
          <Stat icon={<Activity />} label="En lactancia" value={enLactancia} />
          <Stat icon={<CalendarClock />} label="En tratamiento" value={enTratamiento} tono="alerta" />
          <Stat icon={<Scale />} label="Ganancia diaria prom." value={`${gdpPromedio.toFixed(2)} kg`} />
        </section>

        <section className="grid gap-6 lg:grid-cols-5">
          <Card className="shadow-soft lg:col-span-3">
            <CardHeader>
              <CardTitle className="font-display text-2xl">Próximos controles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {proximos.length === 0 && <p className="text-sm text-muted-foreground">No hay controles pendientes.</p>}
              {proximos.map((r) => {
                const t = porId.get(r.terneroId);
                const dias = diasHasta(r.proximaFecha!);
                return (
                  <div key={r.id} className="flex items-center justify-between gap-4 rounded-lg border bg-background p-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <TipoBadge tipo={r.tipo} />
                        <span className="truncate font-medium">{t ? `${t.arete} · ${t.nombre}` : "Ternero eliminado"}</span>
                      </div>
                      <p className="mt-1 truncate text-sm text-muted-foreground">{r.descripcion}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className={dias <= 1 ? "text-sm font-semibold text-destructive" : "text-sm font-semibold"}>
                        {dias < 0 ? `Atrasado ${-dias} d` : dias === 0 ? "Hoy" : `En ${dias} d`}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatearFecha(r.proximaFecha!)}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="shadow-soft lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-display text-2xl">Nacimientos recientes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recientes.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg border bg-background p-3">
                  <div>
                    <p className="font-medium">{t.nombre || "Sin nombre"} <span className="text-muted-foreground">#{t.arete}</span></p>
                    <p className="text-xs text-muted-foreground">{t.raza} · {edadEnDias(t.fechaNacimiento)} días</p>
                  </div>
                  <EstadoBadge estado={t.estado} />
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, tono }: { icon: React.ReactNode; label: string; value: React.ReactNode; tono?: "alerta" }) {
  return (
    <Card className="shadow-soft">
      <CardContent className="flex items-center gap-4 p-5">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full [&_svg]:h-5 [&_svg]:w-5 ${tono === "alerta" ? "bg-accent/15 text-accent" : "bg-secondary text-primary"}`}>
          {icon}
        </span>
        <div>
          <p className="font-display text-3xl font-semibold leading-none">{value}</p>
          <p className="mt-1 text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
