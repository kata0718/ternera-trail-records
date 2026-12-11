import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface MensajeAlerta { id: string; recomendacion: string | null }

export function unirRecomendaciones<T extends { id: string | null; recomendacion?: string | null }>(alertas: T[], mensajes: MensajeAlerta[]): (T & { recomendacion: string | null })[] {
  const porId = new Map(mensajes.map(m => [m.id, m.recomendacion]));
  return alertas.map(a => ({ ...a, recomendacion: (a.id ? porId.get(a.id) : null) ?? a.recomendacion ?? null }));
}

// The externally owned views omit this column; read only matching IDs under the same RLS.
export async function conRecomendaciones<T extends { id: string | null; recomendacion?: string | null }>(alertas: T[]) {
  const ids = [...new Set(alertas.flatMap(a => a.id ? [a.id] : []))];
  const mensajes: MensajeAlerta[] = [];
  const cliente = supabase as unknown as SupabaseClient;
  for (let inicio = 0; inicio < ids.length; inicio += 200) {
    const { data, error } = await cliente.from("alertas").select("id, recomendacion").in("id", ids.slice(inicio, inicio + 200));
    if (error) throw new Error("No se pudieron leer las recomendaciones de cuidado: " + error.message);
    mensajes.push(...(data ?? []) as MensajeAlerta[]);
  }
  return unirRecomendaciones(alertas, mensajes);
}