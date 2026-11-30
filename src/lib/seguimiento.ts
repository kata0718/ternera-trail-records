import { queryOptions } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// New views are consumed without changing the integration-managed schema file.
const vistas = supabase as unknown as SupabaseClient;
export const REFRESCO_MS = 10_000;
export type Fila = Record<string, unknown>;
export interface Lectura { hora: string; valor: number; estado: string | null }
export function texto(f: Fila, ...keys: string[]) {
  for (const k of keys) if (typeof f[k] === "string") return String(f[k]);
  return "";
}
export function numero(f: Fila, ...keys: string[]) {
  for (const k of keys) if (f[k] != null && Number.isFinite(Number(f[k]))) return Number(f[k]);
  return null;
}
export function normalizarVariable(v: string) {
  return v.toLowerCase().includes("ph") ? "ph" : v.toLowerCase();
}
export function lecturasDe(filas: Fila[], variable: string): Lectura[] {
  return filas.filter(f => normalizarVariable(texto(f, "variable", "tipo_medicion")) === normalizarVariable(variable))
    .flatMap(f => {
      const valor = numero(f, "promedio", "valor", "valor_promedio");
      const hora = texto(f, "minuto", "fecha_hora", "hora");
      return valor === null || !hora ? [] : [{ hora, valor, estado: texto(f, "estado", "estado_medicion") || null }];
    }).sort((a,b) => a.hora.localeCompare(b.hora));
}
export function zonaIdeal(ideal: number, rango: number) { return [ideal - rango, ideal + rango] as const; }
export function criticasActivas<T extends { severidad: string | null; estado: string | null }>(alertas: T[]) {
  return alertas.filter(a => a.severidad === "Crítico" && a.estado === "Activa");
}
export function nuevasCriticas<T extends { id: string | null; severidad: string | null; estado: string | null }>(alertas: T[], vistas: Set<string>) {
  return criticasActivas(alertas).filter(a => a.id && !vistas.has(a.id));
}
export const evolucionQuery = (corral?: number) => queryOptions({
  queryKey: ["evolucion", corral ?? "todos"],
  queryFn: async () => {
    let q = vistas.from(corral === undefined ? "v_promedio_minuto" : "v_mediciones_recientes").select("*");
    if (corral !== undefined) q = q.eq("id_corral", corral);
    const { data, error } = await q.limit(10000);
    if (error) throw new Error("La vista de evolución no está disponible en el Supabase vinculado.");
    return (data ?? []) as Fila[];
  }, refetchInterval: REFRESCO_MS,
});
export const alertasHoraQuery = queryOptions({
  queryKey: ["alertas-hora"], queryFn: async () => {
    const { data, error } = await vistas.from("v_alertas_por_hora").select("*");
    if (error) throw new Error("La vista de alertas por hora no está disponible en el Supabase vinculado.");
    return (data ?? []) as Fila[];
  }, refetchInterval: REFRESCO_MS,
});
export function estadoAutomatico(data: unknown): boolean | null {
  if (typeof data === "boolean") return data;
  if (Array.isArray(data)) return estadoAutomatico(data[0]);
  if (data && typeof data === "object") {
    const f = data as Fila;
    for (const key of ["activo", "habilitado", "enabled", "automatico"]) if (typeof f[key] === "boolean") return f[key];
  }
  return null;
}
export const simuladorEstadoQuery = queryOptions({
  queryKey: ["simulador-estado"], queryFn: async () => {
    const { data, error } = await vistas.rpc("simulador_estado");
    if (error) throw new Error("La función simulador_estado no está disponible en el Supabase vinculado.");
    const estado = estadoAutomatico(data);
    if (estado === null) throw new Error("No se pudo interpretar el estado de la simulación automática.");
    return estado;
  }, refetchInterval: REFRESCO_MS,
});
export async function cambiarSimulacion(activo: boolean) {
  // The control remains disabled until simulador_estado can confirm availability.
  const { error } = await vistas.rpc("simulador_automatico", { p_activo: activo });
  if (error) throw new Error("No se pudo cambiar la simulación automática: " + error.message);
}// Practical calf-care guidance used when the database does not provide a recommendation.
export function recomendacionCuidador(variable: string | null | undefined, valor: number | null | undefined, recomendacionBD?: string | null) {
  if (recomendacionBD) return recomendacionBD;
  if (!variable || valor == null) return null;
  const v = normalizarVariable(variable);
  if (v === "ph") return valor > 7.5
    ? "pH del agua alto: vacía y limpia el bebedero, rellénalo con agua fresca y revisa la fuente de agua. Si se repite, avisa para revisar el tratamiento del agua."
    : "pH del agua bajo: cambia el agua del bebedero, lávalo para quitar restos de leche o alimento fermentado y revisa que no entren desinfectantes ácidos.";
  if (v.startsWith("temp")) return valor > 20
    ? "Temperatura alta: abre cortinas y ventanas para ventilar, da sombra, asegura agua fresca y abundante, y evita manejar a los terneros en las horas de más calor. Observa si jadean o están decaídos."
    : "Temperatura baja: cierra corrientes de aire, agrega cama seca de paja abundante, pon capas o chaquetas a los terneros pequeños y ofrece la leche tibia. Revisa que no tiriten.";
  if (v.startsWith("hum")) return valor > 70
    ? "Humedad alta: mejora la ventilación sin crear corrientes, cambia la cama mojada por paja seca, revisa fugas en bebederos y retira el estiércol acumulado."
    : "Humedad baja: puede haber polvo; humedece levemente el pasillo, revisa que la cama no levante polvo y asegura agua fresca disponible.";
  return null;
}
// The alerts list view has no variable/value columns, so read them from the alert message.
export function recomendacionDesdeMensaje(mensaje: string | null | undefined, recomendacionBD?: string | null) {
  const m = (mensaje ?? "").toLowerCase();
  const variable = m.includes("ph") ? "ph" : m.includes("temp") ? "temperatura" : m.includes("hum") ? "humedad" : null;
  const num = m.match(/-?\d+(?:[.,]\d+)?/);
  const valor = num ? Number(num[0].replace(",", ".")) : null;
  return recomendacionCuidador(variable, valor, recomendacionBD);
}
