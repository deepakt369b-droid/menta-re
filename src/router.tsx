import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

/**
 * The router resets scroll when it first renders in the browser. On a slow phone that
 * is seconds after the page appears, so anyone already reading was thrown to the top.
 */
export const keepEarlyScroll = () => {
  let isFirstRender = true;
  return () => {
    const hasScrolled = isFirstRender && typeof window !== "undefined" && window.scrollY > 0;
    isFirstRender = false;
    return !hasScrolled;
  };
};

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: keepEarlyScroll(),
    defaultPreload: "intent",
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
