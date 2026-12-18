import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/regulatory-landscape")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const target = new URL("/uae-regulators", request.url);
        return new Response(null, {
          status: 301,
          headers: {
            Location: target.pathname,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
  beforeLoad: () => {
    throw redirect({ to: "/uae-regulators", statusCode: 301 });
  },
});
