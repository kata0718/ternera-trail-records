import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const REVISAR_CADA_MS = 5 * 60 * 1000;

// Compara la versión con la que se abrió la app contra la publicada (/version.json).
// Si cambió, avisa y, al aceptar, borra cachés y recarga con el código nuevo.
export function ActualizacionApp() {
  const [hayNueva, setHayNueva] = useState(false);

  const revisar = useCallback(async () => {
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { version?: string };
      if (data.version && data.version !== __APP_VERSION__) setHayNueva(true);
    } catch {
      /* Sin conexión: se vuelve a revisar más tarde. */
    }
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD) return;
    void revisar();
    const timer = window.setInterval(() => void revisar(), REVISAR_CADA_MS);
    const alVolver = () => {
      if (document.visibilityState === "visible") void revisar();
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [revisar]);

  const actualizar = async () => {
    try {
      const claves = await caches.keys();
      await Promise.all(claves.map((k) => caches.delete(k)));
      const regs = await navigator.serviceWorker?.getRegistrations();
      await Promise.all((regs ?? []).map((r) => r.update()));
    } catch {
      /* Aun así se recarga. */
    }
    window.location.reload();
  };

  if (!hayNueva) return null;
  return (
    <div
      role="alert"
      className="fixed inset-x-3 bottom-20 z-50 flex items-center justify-between gap-3 rounded-lg border bg-card p-3 text-sm shadow-lg md:inset-x-auto md:bottom-4 md:right-4 md:w-96"
    >
      <span>La app necesita actualizarse: hay una versión nueva.</span>
      <Button size="sm" onClick={() => void actualizar()}>
        Actualizar
      </Button>
    </div>
  );
}
