import { useEffect, useSyncExternalStore } from "react";
import {
  REGISTROS_INICIALES,
  TERNEROS_INICIALES,
  type RegistroSanitario,
  type Ternero,
} from "./ternera-data";

// Almacenamiento local temporal: se reemplaza por la base de datos cuando esté conectada.
interface Estado {
  terneros: Ternero[];
  registros: RegistroSanitario[];
}

const CLAVE = "ternerera:v1";
let estado: Estado = { terneros: TERNEROS_INICIALES, registros: REGISTROS_INICIALES };
const oyentes = new Set<() => void>();
let hidratado = false;

function emitir() {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(CLAVE, JSON.stringify(estado));
  }
  oyentes.forEach((o) => o());
}

function suscribir(o: () => void) {
  oyentes.add(o);
  return () => oyentes.delete(o);
}

const inicial = estado;

export function useTernera() {
  useEffect(() => {
    if (hidratado) return;
    hidratado = true;
    const guardado = window.localStorage.getItem(CLAVE);
    if (guardado) {
      try {
        estado = JSON.parse(guardado) as Estado;
        oyentes.forEach((o) => o());
      } catch {
        /* datos corruptos: se mantienen los iniciales */
      }
    }
  }, []);
  return useSyncExternalStore(
    suscribir,
    () => estado,
    () => inicial,
  );
}

export function agregarTernero(t: Ternero) {
  estado = { ...estado, terneros: [t, ...estado.terneros] };
  emitir();
}

export function actualizarTernero(id: string, cambios: Partial<Ternero>) {
  estado = {
    ...estado,
    terneros: estado.terneros.map((t) => (t.id === id ? { ...t, ...cambios } : t)),
  };
  emitir();
}

export function eliminarTernero(id: string) {
  estado = {
    terneros: estado.terneros.filter((t) => t.id !== id),
    registros: estado.registros.filter((r) => r.terneroId !== id),
  };
  emitir();
}

export function agregarRegistro(r: RegistroSanitario) {
  estado = { ...estado, registros: [r, ...estado.registros] };
  emitir();
}
