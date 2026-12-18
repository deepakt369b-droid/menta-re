import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { Route as RedirectRoute } from "@/routes/regulatory-landscape";

describe("App routing", () => {
  it("matches /, /uae-regulators, and /regulatory-landscape instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/").at(-1)?.routeId).not.toBe(rootRouteId);
    expect(router.matchRoutes("/uae-regulators").at(-1)?.routeId).toBe("/uae-regulators");
    expect(router.matchRoutes("/privacy").at(-1)?.routeId).toBe("/privacy");
    expect(router.matchRoutes("/terms").at(-1)?.routeId).toBe("/terms");
    expect(router.matchRoutes("/regulatory-landscape").at(-1)?.routeId).toBe(
      "/regulatory-landscape",
    );
  });

  it("issues a permanent 301 redirect from /regulatory-landscape to /uae-regulators", async () => {
    const serverConfig = (
      RedirectRoute.options as {
        server?: { handlers?: { GET?: (ctx: { request: Request }) => Response } };
      }
    ).server;
    const getHandler = serverConfig?.handlers?.GET;
    expect(getHandler).toBeTypeOf("function");

    const response = getHandler!({
      request: new Request("https://mentamark.com/regulatory-landscape"),
    });
    expect(response.status).toBe(301);
    expect(response.headers.get("Location")).toBe("/uae-regulators");
  });
});
