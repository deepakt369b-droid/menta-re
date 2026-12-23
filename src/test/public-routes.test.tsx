import { createElement, type ComponentType, type ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { briefings, services } from "@/lib/content";

const state = vi.hoisted(() => ({ loaderData: undefined as unknown }));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({
    options,
    useLoaderData: () => state.loaderData,
    useSearch: () => ({}),
    useParams: () => ({}),
  }),
  notFound: () => new Error("not found"),
  useRouterState: () => "/",
  useNavigate: () => vi.fn(),
  getRouteApi: () => ({ useSearch: () => ({}), useLoaderData: () => state.loaderData }),
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));
vi.mock("@tanstack/react-query", () => ({
  queryOptions: (options: unknown) => options,
  useSuspenseQuery: () => ({ data: [] }),
}));
vi.mock("@/lib/public.functions", () => ({
  listTeam: vi.fn(async () => []),
  listGallery: vi.fn(),
  listPublishedPosts: vi.fn(),
  getPublishedPost: vi.fn(async () => null),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => vi.fn(async () => []) }));
vi.mock("@/lib/motion", async (original) => ({
  ...(await original<typeof import("@/lib/motion")>()),
  useScrollMotion: vi.fn(),
  useGlobeJourney: vi.fn(),
}));

type Options = {
  component: ComponentType;
  head: (context: { loaderData?: unknown; params?: unknown }) => { meta: { title?: string }[] };
  loader?: (context: unknown) => unknown;
};

const routes: [string, () => Promise<{ Route: unknown }>, Record<string, string>?][] = [
  ["/", () => import("@/routes/index")],
  ["/about", () => import("@/routes/about")],
  ["/contact", () => import("@/routes/contact")],
  ["/gallery", () => import("@/routes/gallery")],
  ["/insights", () => import("@/routes/insights.index")],
  ["/insights/$slug", () => import("@/routes/insights.$slug"), { slug: briefings[0]!.slug }],
  ["/privacy", () => import("@/routes/privacy")],
  ["/services", () => import("@/routes/services.index")],
  ["/services/$slug", () => import("@/routes/services.$slug"), { slug: services[0]!.slug }],
  ["/terms", () => import("@/routes/terms")],
  ["/uae-regulators", () => import("@/routes/uae-regulators")],
];

const titles = new Map<string, string>();

describe("public routes", () => {
  afterEach(cleanup);

  it.each(routes)(
    "%s renders one h1 and has a title",
    async (path, load, params) => {
      const options = ((await load()).Route as { options: Options }).options;
      state.loaderData = await options.loader?.({
        params,
        context: { queryClient: { ensureQueryData: async () => [] } },
      });

      render(createElement(options.component));
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

      const title = options
        .head({ loaderData: state.loaderData, params })
        .meta.find((entry) => entry.title)?.title;
      expect(title).toBeTruthy();
      titles.set(path, title!);
    },
    20000,
  );

  it("gives every route its own title", () => {
    expect(titles.size).toBe(routes.length);
    expect(new Set(titles.values()).size).toBe(routes.length);
  });
});
