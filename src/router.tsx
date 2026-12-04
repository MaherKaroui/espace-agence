import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

/** Erreur due à la requête elle-même (4xx, colonne inconnue, contrainte…) : réessayer ne sert à rien. */
function isClientError(error: unknown) {
  const e = error as { status?: number; code?: string } | null;
  if (typeof e?.status === "number") return e.status >= 400 && e.status < 500;
  return typeof e?.code === "string" && /^(22|23|42|PGRST[12])/.test(e.code);
}

export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Coupures réseau et 5xx : 2 nouvelles tentatives (1 s, 2 s). Une 4xx ne change pas en réessayant.
        retry: (failures, error) => failures < 2 && !isClientError(error),
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
