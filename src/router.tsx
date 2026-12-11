import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { conservarCacheLocal } from "./lib/cache-local";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient({
    // Conserva los datos 24 h en memoria para poder mostrarlos sin señal.
    defaultOptions: {
      queries: {
        gcTime: 24 * 60 * 60 * 1000,
        retryDelay: (intento) => Math.min(1000 * 2 ** intento, 10_000),
        refetchOnReconnect: true,
      },
    },
  });
  conservarCacheLocal(queryClient);

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
