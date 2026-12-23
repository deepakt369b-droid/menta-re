import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { InsightsMasonry } from "@/components/insights/InsightsMasonry";
import { PageCta } from "@/components/site/PageCta";
import { PageHero } from "@/components/site/PageHero";
import { SITE_URL, company } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
import { listPublishedPosts } from "@/lib/public.functions";
import { pageMeta } from "@/lib/seo";

const postsQuery = queryOptions({
  queryKey: ["posts", "published"],
  queryFn: async () => {
    try {
      return await listPublishedPosts();
    } catch {
      return [];
    }
  },
});

export const Route = createFileRoute("/insights/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  head: () => ({
    meta: pageMeta(
      "UAE Regulatory Briefings & AML Practice Notes | Méntämark",
      "UAE regulatory briefings on AML/CFT, goAML reporting, sanctions screening and CBUAE or DFSA inspection readiness. Read the practice notes.",
      {
        image: `${SITE_URL}/images/og/og-insights.jpg`,
        imageAlt: "Regulatory Briefings & Practice Notes — Méntämark",
      },
    ),
    links: [{ rel: "canonical", href: `${SITE_URL}/insights` }],
  }),
  component: InsightsPage,
});

function InsightsPage() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);
  const { data: posts } = useSuspenseQuery(postsQuery);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero crumb="Insights" title="Regulatory briefings and practice notes">
        For compliance teams in the UAE, from AML/CFT risk assessments to inspection readiness.
      </PageHero>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-28">
        <InsightsMasonry cmsPosts={posts} />
      </div>
      <PageCta
        title="Need a briefing for your board or compliance committee?"
        action="Request a bespoke regulatory briefing"
      >
        Our senior practitioners deliver private regulatory updates in Dubai, Abu Dhabi and online (
        {company.coverage}).
      </PageCta>
    </div>
  );
}
