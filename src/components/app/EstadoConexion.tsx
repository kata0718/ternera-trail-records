import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

// Aviso cuando no hay señal. Al volver, vuelve a pedir todo sin necesidad de cerrar la app.
export function EstadoConexion() {
  const [enLinea, setEnLinea] = useState(true);
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    const alPerder = () => setEnLinea(false);
    const alVolver = () => {
      setEnLinea(true);
      void queryClient.invalidateQueries();
      void router.invalidate();
    };
    setEnLinea(navigator.onLine);
    window.addEventListener("offline", alPerder);
    window.addEventListener("online", alVolver);
    return () => {
      window.removeEventListener("offline", alPerder);
      window.removeEventListener("online", alVolver);
    };
  }, [queryClient, router]);

  if (enLinea) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-50 bg-amber-100 px-3 py-1 text-center text-xs text-amber-900 dark:bg-amber-900 dark:text-amber-100"
    >
      Sin conexión. La app sigue abierta y se actualizará sola al volver la señal.
    </div>
  );
}
