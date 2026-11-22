import { useState } from "react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceArea, BarChart, Bar, Legend } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EstadoVacio } from "@/components/app/EstadoVacio";
import { corralesQuery, corralesRangosQuery, VARIABLES } from "@/lib/monitoreo";
import { alertasHoraQuery, evolucionQuery, lecturasDe, numero, texto, zonaIdeal } from "@/lib/seguimiento";

function hora(v: string) {
  if (!v) return "";
  return v.includes("T") || v.includes(" ") ? v.slice(11,16) : v;
}
function Punto({ cx, cy, payload }: { cx?: number; cy?: number; payload?: { estado: string | null } }) {
  if (cx === undefined || cy === undefined || !payload) return <g />;
  if (payload.estado !== "Amarillo" && payload.estado !== "Rojo") return <g />;
  return <circle cx={cx} cy={cy} r={4} fill={payload.estado === "Rojo" ? "var(--rojo)" : "var(--amarillo)"} stroke="var(--card)" strokeWidth={1.5} />;
}
export function GraficosDashboard() {
  const [variable, setVariable] = useState<string>("Temperatura");
  const [corral, setCorral] = useState("todos");
  const { data: corrales } = useSuspenseQuery(corralesQuery);
  const rangos = useQuery(corralesRangosQuery);
  const evolucion = useQuery(evolucionQuery(corral === "todos" ? undefined : Number(corral)));
  const alertas = useQuery(alertasHoraQuery);
  const puntos = lecturasDe(evolucion.data ?? [], variable);
  const seleccion = (rangos.data ?? []).filter(c => corral === "todos" || c.id === Number(corral));
  const zonas = seleccion.flatMap(c => {
    const ideal = variable === "Temperatura" ? c.temperatura_ideal : variable === "Humedad" ? c.humedad_ideal : c.ph_ideal;
    const rango = variable === "Temperatura" ? c.rango_temperatura : variable === "Humedad" ? c.rango_humedad : c.rango_ph;
    return ideal == null || rango == null ? [] : [zonaIdeal(Number(ideal), Number(rango))];
  });
  // For Todos, a band is shown only when the selected corrals share the same limits.
  const zona = zonas[0];
  const mismaZona = zona && zonas.length === seleccion.length && zonas.every(z => z[0] === zona[0] && z[1] === zona[1]);
  const barras = new Map<string, { hora: string; Advertencia: number; Crítico: number }>();
  for (const f of alertas.data ?? []) {
    const h = texto(f, "hora", "hora_deteccion", "fecha_hora");
    if (!h) continue;
    const b = barras.get(h) ?? { hora: h, Advertencia: 0, Crítico: 0 };
    const severidad = texto(f, "severidad");
    if (severidad === "Advertencia" || severidad === "Crítico") b[severidad] += numero(f, "cantidad", "total", "conteo") ?? 0;
    else { b.Advertencia += numero(f, "advertencia", "advertencias") ?? 0; b.Crítico += numero(f, "critico", "criticas", "criticos") ?? 0; }
    barras.set(h,b);
  }
  const porHora = [...barras.values()].sort((a,b) => a.hora.localeCompare(b.hora));
  const unidad = variable === "Temperatura" ? "°C" : variable === "Humedad" ? "%" : "pH";
  return <div className="grid gap-7 xl:grid-cols-[1.6fr_1fr]">
    <section aria-labelledby="evolucion" className="min-w-0">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><h2 id="evolucion" className="text-xl">Evolución de las últimas horas</h2>
        <div className="flex flex-wrap gap-2">
          <Select value={variable} onValueChange={setVariable}><SelectTrigger aria-label="Variable del gráfico" className="w-36 bg-card"><SelectValue /></SelectTrigger><SelectContent>{VARIABLES.map(v => <SelectItem key={v} value={v}>{v === "pH del agua" ? "pH" : v}</SelectItem>)}</SelectContent></Select>
          <Select value={corral} onValueChange={setCorral}><SelectTrigger aria-label="Corral del gráfico" className="w-36 bg-card"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos</SelectItem>{corrales.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>)}</SelectContent></Select>
        </div>
      </div>
      <div className="h-72 w-full" aria-label={`Evolución de ${variable} en ${corral === "todos" ? "todos los corrales" : corrales.find(c => c.id === Number(corral))?.nombre}`}>
        {evolucion.isPending ? <EstadoVacio mensaje="Consultando las últimas mediciones…" /> : evolucion.isError ? <EstadoVacio mensaje={evolucion.error.message} /> : puntos.length === 0 ? <EstadoVacio /> : <ResponsiveContainer width="100%" height="100%"><LineChart data={puntos} margin={{ top: 15, right: 18, bottom: 5, left: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="hora" tickFormatter={hora} minTickGap={45} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis domain={[d => Math.min(Number(d), mismaZona && zona ? zona[0] : Number(d)), d => Math.max(Number(d), mismaZona && zona ? zona[1] : Number(d))]} unit={` ${unidad}`} width={55} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip labelFormatter={v => hora(String(v))} formatter={(v) => [`${Number(v).toLocaleString("es-CL")} ${unidad}`, variable]} contentStyle={{ background: "var(--card)", borderColor: "var(--border)", borderRadius: 8 }} />
          {mismaZona && zona && <ReferenceArea y1={zona[0]} y2={zona[1]} fill="var(--verde-soft)" fillOpacity={0.7} ifOverflow="extendDomain" />}
          <Line dataKey="valor" name={variable} stroke="var(--primary)" strokeWidth={2} dot={<Punto />} activeDot={{ r: 5 }} isAnimationActive={false} />
        </LineChart></ResponsiveContainer>}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-verde-soft" />Zona ideal{mismaZona && zona ? `: ${zona[0]} a ${zona[1]} ${unidad}` : ""}</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amarillo" />Amarillo</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rojo" />Rojo</span></div>
      {!mismaZona && zonas.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Los corrales tienen zonas ideales distintas. Selecciona un corral para ver su franja.</p>}
    </section>
    <section aria-labelledby="por-hora" className="min-w-0"><h2 id="por-hora" className="mb-5 text-xl">Alertas por hora</h2><div className="h-72 w-full">
      {alertas.isPending ? <EstadoVacio mensaje="Consultando las alertas…" /> : alertas.isError ? <EstadoVacio mensaje={alertas.error.message} /> : porHora.length === 0 ? <EstadoVacio mensaje="Sin alertas registradas en este período." /> : <ResponsiveContainer width="100%" height="100%"><BarChart data={porHora} margin={{ top: 15, right: 10, bottom: 5, left: -22 }}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="hora" tickFormatter={hora} minTickGap={30} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip labelFormatter={v => hora(String(v))} contentStyle={{ background: "var(--card)", borderColor: "var(--border)" }} /><Legend wrapperStyle={{ fontSize: 12 }} /><Bar dataKey="Advertencia" stackId="alertas" fill="var(--amarillo)" maxBarSize={25} isAnimationActive={false} /><Bar dataKey="Crítico" stackId="alertas" fill="var(--rojo)" radius={[3,3,0,0]} maxBarSize={25} isAnimationActive={false} /></BarChart></ResponsiveContainer>}
    </div></section>
  </div>;
}