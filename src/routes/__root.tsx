import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { BackToTop } from "@/components/site/BackToTop";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Tracking } from "@/components/site/Tracking";
import { getSiteSettings, type PublicSettings } from "@/lib/public.functions";
import { orgJsonLd } from "@/lib/content";
import { serializeJsonLd } from "@/lib/seo";
import { VERIFY_RE } from "@/lib/validation";
import { useLenis } from "@/lib/motion";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow text-primary">Error 404</p>
        <h1 className="display mt-4 text-5xl text-foreground">Page not found</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary mt-6">
          Go home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page could not be displayed. Refresh to try again, or go back to the home page. If it
          keeps failing, email info@mentamark.com.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn btn-primary"
          >
            Try again
          </button>
          <a href="/" className="btn btn-outline">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ context }) => {
    try {
      const settings = await context.queryClient.ensureQueryData({
        queryKey: ["site-settings"],
        queryFn: () => getSiteSettings(),
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
      });
      return { settings };
    } catch (err) {
      console.error("[root] Failed to load site settings:", err);
      return { settings: null };
    }
  },
  head: ({ loaderData }) => {
    const s = loaderData?.settings;
    const meta: Array<Record<string, string>> = [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: s?.site_title ?? "Méntämark Global Consulting" },
      {
        name: "description",
        content: s?.site_description ?? "UAE regulatory compliance and risk advisory.",
      },
      { name: "author", content: "Méntämark Global Consulting FZC LLC" },
      { name: "theme-color", content: "#0C1440" },
      { property: "og:site_name", content: "Méntämark Global Consulting" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (s?.google_verification && VERIFY_RE.test(s.google_verification))
      meta.push({ name: "google-site-verification", content: s.google_verification });
    if (s?.bing_verification && VERIFY_RE.test(s.bing_verification))
      meta.push({ name: "msvalidate.01", content: s.bing_verification });
    return {
      meta,
      links: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fonts/playfair-display-normal.woff2",
          crossOrigin: "anonymous",
        },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fonts/playfair-display-italic.woff2",
          crossOrigin: "anonymous",
        },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fonts/plus-jakarta-sans-normal.woff2",
          crossOrigin: "anonymous",
        },
        { rel: "stylesheet", href: appCss },
      ],
      scripts: [{ type: "application/ld+json", children: serializeJsonLd(orgJsonLd) }],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const STRIP_EXTENSION_ATTRS = `(function () {
  var ATTRS = ["bis_skin_checked", "bis_register", "data-isms coding", "js_stat_page_id"];
  function strip() {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var els = document.querySelectorAll("[" + a + "]");
      for (var j = 0; j < els.length; j++) els[j].removeAttribute(a);
    }
    document.documentElement && document.documentElement.removeAttribute("js_stat_page_id");
  }
  try {
    strip();
    var mo = new MutationObserver(strip);
    mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ATTRS });
    window.setTimeout(function () { mo.disconnect(); }, 15000);
  } catch (e) {}
})();`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AE" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: STRIP_EXTENSION_ATTRS }} />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function PublicChrome({
  children,
  settings,
}: {
  children: ReactNode;
  settings: PublicSettings | null;
}) {
  useLenis();
  return (
    <>
      <a
        href="#main"
        className="btn btn-signal sr-only fixed left-4 top-4 z-[60] focus:not-sr-only"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} />
      <BackToTop />
      <WhatsAppButton />
    </>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const settings = Route.useLoaderData()?.settings ?? null;
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isApp = pathname.startsWith("/admin") || pathname.startsWith("/auth");

  return (
    <QueryClientProvider client={queryClient}>
      {isApp ? (
        <Outlet />
      ) : (
        <PublicChrome settings={settings}>
          <Outlet />
        </PublicChrome>
      )}
      {!isApp && <Tracking ids={settings} />}
      <Toaster />
    </QueryClientProvider>
  );
}
