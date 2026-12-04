export const MODOS = ["sistema", "claro", "oscuro"] as const;
export const COLORES = ["verde", "azul", "terracota", "morado"] as const;
export type Modo = (typeof MODOS)[number];
export type Color = (typeof COLORES)[number];
export interface Preferencias { modo: Modo; color: Color }
export const APARIENCIA_KEY = "san-carlos-apariencia";
export function leerPreferencias(valor: string | null): Preferencias {
  try {
    const data: unknown = JSON.parse(valor ?? "null");
    if (data && typeof data === "object") {
      const p = data as Record<string, unknown>;
      const color = p["color"] === "grafito" ? "morado" : p["color"];
      return { modo: MODOS.includes(p["modo"] as Modo) ? p["modo"] as Modo : "sistema", color: COLORES.includes(color as Color) ? color as Color : "verde" };
    }
  } catch { /* An invalid browser preference must not prevent access. */ }
  return { modo: "sistema", color: "verde" };
}
export function esOscuro(modo: Modo, sistemaOscuro: boolean) {
  return modo === "oscuro" || (modo === "sistema" && sistemaOscuro);
}