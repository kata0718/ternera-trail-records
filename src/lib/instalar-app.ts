import { useSyncExternalStore } from "react";

type EventoInstalar = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
export type EstadoInstalacion = "instalada" | "disponible" | "ios" | "no";

let evento: EventoInstalar | null = null;
let seInstalo = false;
let escuchando = false;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

// Chrome, Edge y Android avisan una sola vez que la app se puede instalar: se guarda para usarlo con el botón.
export function escucharInstalacion() {
  if (typeof window === "undefined" || escuchando) return;
  escuchando = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    evento = e as EventoInstalar;
    avisar();
  });
  window.addEventListener("appinstalled", () => {
    evento = null;
    seInstalo = true;
    avisar();
  });
}

function yaInstalada() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function esIos() {
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function estadoActual(): EstadoInstalacion {
  if (typeof window === "undefined") return "no";
  if (seInstalo || yaInstalada()) return "instalada";
  if (evento) return "disponible";
  if (esIos()) return "ios";
  return "no";
}

export function useEstadoInstalacion(): EstadoInstalacion {
  return useSyncExternalStore(
    (cb) => {
      escucharInstalacion();
      oyentes.add(cb);
      return () => void oyentes.delete(cb);
    },
    estadoActual,
    () => "no",
  );
}

export async function instalarApp() {
  if (!evento) return;
  const e = evento;
  await e.prompt();
  await e.userChoice;
  evento = null; // El aviso solo se puede usar una vez.
  avisar();
}
