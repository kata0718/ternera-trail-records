export type Sexo = "Hembra" | "Macho";
export type Estado = "Lactancia" | "Destete" | "Recría" | "En tratamiento";
export type TipoRegistro = "Vacuna" | "Tratamiento" | "Revisión";

export interface Ternero {
  id: string;
  arete: string;
  nombre: string;
  sexo: Sexo;
  raza: string;
  fechaNacimiento: string; // YYYY-MM-DD
  pesoNacer: number;
  pesoActual: number;
  madre: string;
  estado: Estado;
  guachera: string;
}

export interface RegistroSanitario {
  id: string;
  terneroId: string;
  fecha: string;
  tipo: TipoRegistro;
  descripcion: string;
  proximaFecha?: string;
}

export const ESTADOS: Estado[] = ["Lactancia", "Destete", "Recría", "En tratamiento"];
export const TIPOS_REGISTRO: TipoRegistro[] = ["Vacuna", "Tratamiento", "Revisión"];

export const TERNEROS_INICIALES: Ternero[] = [
  { id: "t1", arete: "0736", nombre: "Canela", sexo: "Hembra", raza: "Holstein", fechaNacimiento: "2026-10-02", pesoNacer: 38, pesoActual: 62, madre: "V-412", estado: "Lactancia", guachera: "G-01" },
  { id: "t2", arete: "0741", nombre: "Pimienta", sexo: "Hembra", raza: "Overo Colorado", fechaNacimiento: "2026-10-09", pesoNacer: 35, pesoActual: 55, madre: "V-388", estado: "Lactancia", guachera: "G-02" },
  { id: "t3", arete: "0745", nombre: "Toro Chico", sexo: "Macho", raza: "Holstein", fechaNacimiento: "2026-10-15", pesoNacer: 41, pesoActual: 58, madre: "V-405", estado: "En tratamiento", guachera: "G-03" },
  { id: "t4", arete: "0702", nombre: "Luna", sexo: "Hembra", raza: "Jersey", fechaNacimiento: "2026-08-20", pesoNacer: 27, pesoActual: 84, madre: "V-371", estado: "Destete", guachera: "C-01" },
  { id: "t5", arete: "0688", nombre: "Brisa", sexo: "Hembra", raza: "Holstein", fechaNacimiento: "2026-07-11", pesoNacer: 39, pesoActual: 118, madre: "V-350", estado: "Recría", guachera: "C-02" },
  { id: "t6", arete: "0752", nombre: "Trigo", sexo: "Macho", raza: "Overo Colorado", fechaNacimiento: "2026-11-01", pesoNacer: 37, pesoActual: 44, madre: "V-420", estado: "Lactancia", guachera: "G-04" },
];

export const REGISTROS_INICIALES: RegistroSanitario[] = [
  { id: "r1", terneroId: "t1", fecha: "2026-10-03", tipo: "Revisión", descripcion: "Calostrado correcto, ombligo desinfectado", },
  { id: "r2", terneroId: "t3", fecha: "2026-11-12", tipo: "Tratamiento", descripcion: "Diarrea leve, electrolitos orales", proximaFecha: "2026-11-16" },
  { id: "r3", terneroId: "t4", fecha: "2026-10-20", tipo: "Vacuna", descripcion: "Clostridiales 1ª dosis", proximaFecha: "2026-11-19" },
  { id: "r4", terneroId: "t5", fecha: "2026-09-25", tipo: "Vacuna", descripcion: "IBR / DVB", proximaFecha: "2026-12-10" },
  { id: "r5", terneroId: "t2", fecha: "2026-11-05", tipo: "Revisión", descripcion: "Control de peso y consumo de sustituto lácteo", proximaFecha: "2026-11-20" },
];

const DIA_MS = 24 * 60 * 60 * 1000;

function toDate(iso: string) {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function hoyISO(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function edadEnDias(fechaNacimiento: string, hoy = hoyISO()) {
  return Math.max(0, Math.round((toDate(hoy).getTime() - toDate(fechaNacimiento).getTime()) / DIA_MS));
}

export function diasHasta(fecha: string, hoy = hoyISO()) {
  return Math.round((toDate(fecha).getTime() - toDate(hoy).getTime()) / DIA_MS);
}

/** Ganancia diaria de peso en kg/día desde el nacimiento. */
export function gananciaDiaria(t: Pick<Ternero, "pesoNacer" | "pesoActual" | "fechaNacimiento">, hoy = hoyISO()) {
  const dias = edadEnDias(t.fechaNacimiento, hoy);
  if (dias === 0) return 0;
  return (t.pesoActual - t.pesoNacer) / dias;
}

export function formatearFecha(iso: string) {
  return toDate(iso).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export function nuevoId(prefijo: string) {
  return `${prefijo}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
