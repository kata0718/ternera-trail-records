import { dehydrate, hydrate, type QueryClient } from "@tanstack/react-query";

const CLAVE = "san-carlos-cache-v1";
const MAX_EDAD_MS = 7 * 24 * 60 * 60 * 1000;
const EXCLUIDAS = ["historial", "usuarios"];

// Guarda en el dispositivo las últimas lecturas recibidas de Supabase y las recupera al abrir,
// para que la app instalada muestre algo útil sin señal. Con señal, todo se vuelve a pedir y se reemplaza.
export function conservarCacheLocal(queryClient: QueryClient) {
  if (typeof window === "undefined") return;
  try {
    const crudo = window.localStorage.getItem(CLAVE);
    if (crudo) {
      const { t, estado } = JSON.parse(crudo) as { t: number; estado: Parameters<typeof hydrate>[1] };
      if (Date.now() - t < MAX_EDAD_MS) hydrate(queryClient, estado);
    }
  } catch {
    /* Un respaldo dañado no debe impedir abrir la app. */
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const guardar = () => {
    try {
      const estado = dehydrate(queryClient, {
        shouldDehydrateQuery: (q) => q.state.status === "success" && !EXCLUIDAS.includes(String(q.queryKey[0])),
      });
      window.localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), estado }));
    } catch {
      /* Almacenamiento lleno o bloqueado: se sigue sin respaldo. */
    }
  };
  queryClient.getQueryCache().subscribe(() => {
    clearTimeout(timer);
    timer = setTimeout(guardar, 1000);
  });
}
