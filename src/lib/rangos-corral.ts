/** Reglas de la pantalla Parámetros: rangos por corral guardados en la tabla corrales. */

export const VARIABLES_CORRAL = [
  { clave: "temperatura", nombre: "Temperatura", unidad: "°C", ideal: "temperatura_ideal", rango: "rango_temperatura" },
  { clave: "humedad", nombre: "Humedad", unidad: "%", ideal: "humedad_ideal", rango: "rango_humedad" },
  { clave: "ph", nombre: "pH del agua", unidad: "pH", ideal: "ph_ideal", rango: "rango_ph" },
] as const;

export type CampoCorral = (typeof VARIABLES_CORRAL)[number]["ideal" | "rango"];
export type ValoresCorral = Record<CampoCorral, number>;

/** Proporción del rango, desde cada límite hacia adentro, que es zona de advertencia. */
export const PROPORCION_ADVERTENCIA = 0.4;

const LIMITES_VALIDOS: Partial<Record<CampoCorral, { min: number; max: number; etiqueta: string }>> = {
  temperatura_ideal: { min: -20, max: 60, etiqueta: "Temperatura ideal" },
  rango_temperatura: { min: 0, max: 40, etiqueta: "Rango de temperatura" },
  rango_humedad: { min: 0, max: 50, etiqueta: "Rango de humedad" },
  rango_ph: { min: 0, max: 7, etiqueta: "Rango de pH" },
};

const ETIQUETAS: Record<CampoCorral, string> = {
  temperatura_ideal: "Temperatura ideal",
  rango_temperatura: "Rango de temperatura",
  humedad_ideal: "Humedad ideal",
  rango_humedad: "Rango de humedad",
  ph_ideal: "pH ideal",
  rango_ph: "Rango de pH",
};

const redondear = (n: number) => Math.round(n * 10000) / 10000;

export interface Zonas {
  /** Límite inferior: ideal − rango */
  x: number;
  /** Inicio del verde: límite inferior + 40 % del rango */
  a: number;
  /** Fin del verde: límite superior − 40 % del rango */
  b: number;
  /** Límite superior: ideal + rango */
  y: number;
}

export function calcularZonas(ideal: number, rango: number): Zonas {
  const margen = rango * PROPORCION_ADVERTENCIA;
  return {
    x: redondear(ideal - rango),
    a: redondear(ideal - rango + margen),
    b: redondear(ideal + rango - margen),
    y: redondear(ideal + rango),
  };
}

export function formatearValor(n: number) {
  return n.toLocaleString("es-CL", { maximumFractionDigits: 2 });
}

export function textoZonas(z: Zonas) {
  const f = formatearValor;
  return `Verde: de ${f(z.a)} a ${f(z.b)}. Amarillo: de ${f(z.x)} a ${f(z.a)} y de ${f(z.b)} a ${f(z.y)}. Rojo: menos de ${f(z.x)} o más de ${f(z.y)}`;
}

/** Convierte texto del formulario (acepta coma decimal) a número, o null si no es válido. */
export function leerNumero(texto: string): number | null {
  const limpio = texto.trim().replace(",", ".");
  if (limpio === "") return null;
  const n = Number(limpio);
  return Number.isFinite(n) ? n : null;
}

/** Valida los 6 valores del formulario. Devuelve los números listos o la lista de errores. */
export function validarCorral(
  textos: Record<CampoCorral, string>,
): { ok: true; valores: ValoresCorral } | { ok: false; errores: Partial<Record<CampoCorral, string>> } {
  const errores: Partial<Record<CampoCorral, string>> = {};
  const valores = {} as ValoresCorral;
  for (const campo of Object.keys(ETIQUETAS) as CampoCorral[]) {
    const n = leerNumero(textos[campo] ?? "");
    if (n === null) {
      errores[campo] = `${ETIQUETAS[campo]}: escribe un número.`;
      continue;
    }
    const lim = LIMITES_VALIDOS[campo];
    if (lim && (n < lim.min || n > lim.max)) {
      errores[campo] = `${lim.etiqueta}: debe estar entre ${formatearValor(lim.min)} y ${formatearValor(lim.max)}.`;
      continue;
    }
    valores[campo] = n;
  }
  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, valores };
}
