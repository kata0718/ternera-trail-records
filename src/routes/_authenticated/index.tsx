import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { ArrowRight, Droplets, FlaskConical, Thermometer, Sprout } from "lucide-react";
import { ResponsiveContainer, LineChart, Line } from "recharts";
import { Button } from "@/components/ui/button";
import { SeveridadBadge } from "@/components/app/EstadoBadge";
import { RouteError } from "@/components/app/RouteError";
import { GraficosDashboard } from "@/components/app/GraficosDashboard";
import { Recomendacion } from "@/components/app/Recomendacion";
import { EstadoVacio } from "@/components/app/EstadoVacio";
import { alertasActivasQuery, formatearFechaHora, formatearNumero, formatearUnidad, resumenDiaQuery } from "@/lib/monitoreo";
import { evolucionQuery, lecturasDe, recomendacionCuidador } from "@/lib/seguimiento";
import { useEffect, useState } from "react";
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
      queryClient.ensureQueryData(alertasActivasQuery),
    ]),
  errorComponent: RouteError,
  component: Dashboard,
});

const iconos = { Temperatura: Thermometer, Humedad: Droplets, "pH del agua": FlaskConical } as const;
function Dashboard() {
  const { perfil } = Route.useRouteContext();
  const { data: resumen } = useSuspenseQuery(resumenDiaQuery);
  const { data: alertas } = useSuspenseQuery(alertasActivasQuery);
  const evolucion = useQuery(evolucionQuery());
  const [saludo, setSaludo] = useState("Hola");
  useEffect(() => {
    const actualizar = () => { const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "America/Santiago", hour: "2-digit", hourCycle: "h23" }).format(new Date())); setSaludo(h < 12 ? "Buenos días" : h < 20 ? "Buenas tardes" : "Buenas noches"); };
    actualizar(); const timer = setInterval(actualizar, 60_000); return () => clearInterval(timer);
  }, []);
  return <div className="space-y-9">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-primary"><Sprout className="h-4 w-4" />Fundo San Carlos</p><h1 className="font-display text-3xl font-medium sm:text-4xl">{saludo}, {perfil?.nombre.split(" ")[0] ?? "bienvenido"}.</h1><p className="mt-2 text-sm text-muted-foreground">Una mirada al bienestar de tu ternerera.</p></div><span className="flex items-center gap-2 text-xs text-muted-foreground"><span className="h-2 w-2 rounded-full bg-verde" />Monitoreo en vivo</span></header>
    <section aria-labelledby="resumen"><h2 id="resumen" className="mb-4 text-xl">Promedio del día</h2><div className="grid gap-4 sm:grid-cols-3">{(["Temperatura", "Humedad", "pH del agua"] as const).map(v => {
      const r = resumen.find(x => x.variable === v); const Icono = iconos[v]; const tendencia = lecturasDe(evolucion.data ?? [], v);
      return <article key={v} className="relative overflow-hidden rounded-lg border bg-card p-6 shadow-field"><div className="flex items-center justify-between"><p className="text-sm font-medium text-muted-foreground">{v}</p><span className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-primary"><Icono className="h-5 w-5" strokeWidth={1.5} /></span></div><div className="mt-4 flex items-end justify-between gap-3"><p className="tabular text-4xl font-semibold text-forest">{r ? formatearNumero(r.promedio) : "—"}<span className="ml-1 text-lg font-normal text-muted-foreground">{r ? formatearUnidad(r.unidad_medida) : ""}</span></p>{tendencia.length > 1 && <div className="h-10 w-20 shrink-0" aria-label={`Tendencia de ${v}`}><ResponsiveContainer><LineChart data={tendencia.slice(-60)}><Line dataKey="valor" stroke="var(--primary)" strokeWidth={1.5} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer></div>}</div><p className="tabular mt-3 text-xs text-muted-foreground">{r ? `Mín. ${formatearNumero(r.minimo,2)} · Máx. ${formatearNumero(r.maximo,2)}` : "Sin mediciones hoy"}</p></article>;
    })}</div></section>
    <GraficosDashboard />
    <section aria-labelledby="alertas-activas" className="border-t pt-7"><div className="flex flex-wrap items-center justify-between gap-2"><h2 id="alertas-activas" className="text-2xl">Alertas activas <span className="font-sans text-base text-muted-foreground">({alertas.length})</span></h2><Button asChild variant="ghost" size="sm"><Link to="/alertas" search={{ estado: "Activa" }}>Ver todas <ArrowRight /></Link></Button></div>{alertas.length === 0 ? <EstadoVacio mensaje="Todo tranquilo. No hay alertas activas en la ternerera." /> : <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{alertas.slice(0,6).map(a => <li key={a.id} className="rounded-lg border bg-card p-5 shadow-field"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-forest">{a.corral}</h3><SeveridadBadge severidad={a.severidad} /></div><p className="tabular mt-3 text-sm">{a.variable === "ph" ? "pH" : a.variable ? a.variable.charAt(0).toUpperCase() + a.variable.slice(1) : "Medición"}: <strong>{formatearNumero(a.valor,2)}{formatearUnidad(a.unidad)}</strong></p><p className="mt-1 text-xs text-muted-foreground">{formatearFechaHora(a.fecha_deteccion)}</p><Recomendacion texto={recomendacionCuidador(a.variable, a.valor, a.recomendacion)} /></li>)}</ul>}</section>
  </div>;
}
