import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Rol = "Administrador" | "Encargado";
export type EstadoMedicion = "Verde" | "Amarillo" | "Rojo";
export const ESTADOS_ALERTA = ["Activa", "Reconocida", "Resuelta"] as const;
export const VARIABLES = ["Temperatura", "Humedad", "pH del agua"] as const;

import { REFRESCO_MS } from "@/lib/seguimiento";

function fallar(error: { message: string } | null): asserts error is null {
  if (error) throw new Error(error.message);
}

export interface Perfil {
  id: string;
  nombre: string;
  correo: string;
  rol: Rol;
  estado: string;
}

export const perfilQuery = (authId: string) =>
  queryOptions({
    queryKey: ["perfil", authId],
    queryFn: async (): Promise<Perfil | null> => {
      const { data, error } = await supabase
        .from("usuarios")
        .select("id, nombre, correo, rol, estado")
        .eq("auth_id", authId)
        .maybeSingle();
      fallar(error);
      return data as Perfil | null;
    },
    staleTime: 60_000,
  });

export const corralesQuery = queryOptions({
  queryKey: ["corrales"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("corrales")
      .select("id, nombre, capacidad, activo")
      .order("id");
    fallar(error);
    return data;
  },
  refetchInterval: REFRESCO_MS,
  staleTime: 5 * 60_000,
});

export const resumenDiaQuery = queryOptions({
  queryKey: ["resumen-dia"],
  queryFn: async () => {
    const { data, error } = await supabase.from("v_resumen_dia").select("*");
    fallar(error);
    return data;
  },
  refetchInterval: REFRESCO_MS,
});

export const catalogoCorralesQuery = queryOptions({
  queryKey: ["catalogo-corrales"],
  queryFn: async () => {
    const { data, error } = await supabase.from("v_catalogo_corrales").select("*");
    fallar(error);
    return data;
  },
  refetchInterval: REFRESCO_MS,
});

export const alertasActivasQuery = queryOptions({
  queryKey: ["alertas", "activas"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("v_alertas_activas")
      .select("*")
      .order("fecha_deteccion", { ascending: false });
    fallar(error);
    return data as (typeof data[number] & { recomendacion?: string | null })[];
  },
  refetchInterval: REFRESCO_MS,
});

export const ultimaLecturaQuery = queryOptions({
  queryKey: ["ultima-lectura"],
  queryFn: async () => {
    const { data, error } = await supabase.from("v_ultima_lectura").select("*");
    fallar(error);
    return data;
  },
  refetchInterval: REFRESCO_MS,
});

export const ternerosQuery = queryOptions({
  queryKey: ["terneros"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("terneros")
      .select("id, caravana, peso_kg, id_corral_actual")
      .eq("activo", true)
      .order("caravana");
    fallar(error);
    return data;
  },
  refetchInterval: REFRESCO_MS,
});

export const alertasQuery = (estado: string | undefined) =>
  queryOptions({
    queryKey: ["alertas", "lista", estado ?? "todas"],
    queryFn: async () => {
      let q = supabase.from("v_alertas").select("*").order("fecha_deteccion", { ascending: false }).limit(300);
      if (estado) q = q.eq("estado", estado);
      const { data, error } = await q;
      fallar(error);
      return data as (typeof data[number] & { recomendacion?: string | null })[];
    },
    refetchInterval: REFRESCO_MS,
  });

export const historialQuery = (fecha: string, corral: number | undefined) =>
  queryOptions({
    queryKey: ["historial", fecha, corral ?? "todos"],
    queryFn: async () => {
      let q = supabase
        .from("medicion")
        .select(
          "id_medicion, valor, fecha_hora, estado_medicion(nombre), parametro!inner(id_corral, corrales(nombre), tipo_medicion(nombre, unidad_medida))",
        )
        .gte("fecha_hora", `${fecha}T00:00:00`)
        .lt("fecha_hora", `${sumarDia(fecha)}T00:00:00`)
        .order("fecha_hora", { ascending: false })
        .limit(500);
      if (corral) q = q.eq("parametro.id_corral", corral);
      const { data, error } = await q;
      fallar(error);
      return data;
    },
  });

export const corralesRangosQuery = queryOptions({
  queryKey: ["corrales", "rangos"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("corrales")
      .select("id, nombre, temperatura_ideal, rango_temperatura, humedad_ideal, rango_humedad, ph_ideal, rango_ph")
      .order("id");
    fallar(error);
    return data;
  },
});

export const usuariosQuery = queryOptions({
  queryKey: ["usuarios"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("usuarios")
      .select("id, nombre, correo, rol, estado, ultimo_acceso")
      .order("nombre");
    fallar(error);
    return data;
  },
});

/* ---------- Fechas ---------- */

/** Fecha de hoy (YYYY-MM-DD) en horario de Chile. */
export function hoySantiago(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(now);
}

export function sumarDia(fecha: string) {
  const [y = 1970, m = 1, d = 1] = fecha.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

/**
 * Formatea fechas de la base. Las mediciones se guardan sin zona horaria, ya en
 * horario de Chile, así que se muestran tal cual; las que traen zona se pasan a Chile.
 */
export function formatearFechaHora(valor: string | null | undefined) {
  if (!valor) return "—";
  const tieneZona = /([zZ]|[+-]\d{2}(:?\d{2})?)$/.test(valor);
  if (tieneZona) {
    return new Intl.DateTimeFormat("es-CL", {
      timeZone: "America/Santiago",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(valor));
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(valor);
  if (!m) return valor;
  return `${m[3]}-${m[2]}-${m[1]} ${m[4]}:${m[5]}`;
}

export function formatearNumero(v: number | null | undefined, decimales = 1) {
  if (v === null || v === undefined) return "—";
  return Number(v).toLocaleString("es-CL", { minimumFractionDigits: 0, maximumFractionDigits: decimales });
}

export function formatearUnidad(unidad: string | null | undefined) {
  if (!unidad) return "";
  return unidad === "pH" ? " pH" : ` ${unidad}`;
}
