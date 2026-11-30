import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BellRing, Volume2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Recomendacion } from "@/components/app/Recomendacion";
import { alertasActivasQuery, formatearNumero, formatearUnidad } from "@/lib/monitoreo";
import { criticasActivas, nuevasCriticas, recomendacionCuidador } from "@/lib/seguimiento";

export function useCriticas() {
  const consulta = useQuery(alertasActivasQuery);
  return { ...consulta, cantidad: criticasActivas(consulta.data ?? []).length };
}
export function AvisosCriticos({ usuario }: { usuario: string }) {
  const { data } = useCriticas();
  const vistas = useRef<Set<string> | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const avisos = useRef<string[]>([]);
  const [sonidoActivo, setSonidoActivo] = useState(false);
  const [permiso, setPermiso] = useState<NotificationPermission | "no-disponible">("default");
  useEffect(() => {
    setPermiso("Notification" in window ? Notification.permission : "no-disponible");
    return () => { void audio.current?.close(); avisos.current.forEach(id => toast.dismiss(id)); };
  }, []);
  useEffect(() => { vistas.current = null; }, [usuario]);
  async function activar() {
    try {
      audio.current ??= new AudioContext();
      await audio.current.resume();
      setSonidoActivo(audio.current.state === "running");
      if ("Notification" in window) setPermiso(await Notification.requestPermission());
      else setPermiso("no-disponible");
    } catch { toast.error("El navegador no permitió activar los avisos."); }
  }
  useEffect(() => {
    if (!data) return;
    if (vistas.current === null) { vistas.current = new Set(data.flatMap(a => a.id ? [a.id] : [])); return; }
    const nuevas = nuevasCriticas(data, vistas.current);
    data.forEach(a => { if (a.id) vistas.current?.add(a.id); });
    for (const a of nuevas) {
      avisos.current.push(`critica-${a.id}`);
      const valor = `${formatearNumero(a.valor, 2)}${formatearUnidad(a.unidad)}`;
      toast.custom(id => <div role="alert" className="w-full max-w-sm rounded-lg border border-rojo bg-rojo-soft p-4 text-rojo-fg shadow-field"><div className="flex items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-sm font-bold"><BellRing className="h-4 w-4" />Alerta Crítica · {a.corral}</p><p className="mt-2 text-sm">{a.variable}: <strong>{valor}</strong></p></div><Button variant="ghost" size="icon" aria-label="Cerrar alerta crítica" className="h-7 w-7 shrink-0 text-rojo-fg" onClick={() => toast.dismiss(id)}><X /></Button></div><Recomendacion texto={recomendacionCuidador(a.variable, a.valor, a.recomendacion)} /></div>, { id: `critica-${a.id}`, duration: Infinity });
      if (audio.current?.state === "running") {
        const ctx = audio.current;
        const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
        oscillator.connect(gain); gain.connect(ctx.destination); oscillator.frequency.value = 740;
        gain.gain.setValueAtTime(0.12, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        oscillator.start(); oscillator.stop(ctx.currentTime + 0.3);
      }
      if ("Notification" in window && Notification.permission === "granted") {
        try { new Notification(`Alerta Crítica · ${a.corral}`, { body: `${a.variable}: ${valor}${recomendacionCuidador(a.variable, a.valor, a.recomendacion) ? `\nQué hacer: ${recomendacionCuidador(a.variable, a.valor, a.recomendacion)}` : ""}`, icon: "/favicon.png", tag: `critica-${a.id}`, requireInteraction: true }); } catch { /* In-app warning stays visible if system notifications are unavailable. */ }
      }
    }
  }, [data]);
  return <Button variant="ghost" size="sm" className="max-w-full justify-start text-muted-foreground hover:bg-muted hover:text-primary" onClick={activar}><Volume2 className="h-4 w-4" />{permiso === "granted" && sonidoActivo ? "Sonido y avisos activos" : permiso === "granted" || permiso === "denied" || permiso === "no-disponible" ? sonidoActivo ? "Sonido activo" : "Activar sonido" : "Activar avisos"}</Button>;
}