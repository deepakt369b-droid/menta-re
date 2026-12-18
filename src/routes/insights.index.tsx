import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "@/components/icons/nvidia";
import { InsightsMasonry } from "@/components/insights/InsightsMasonry";
import { MaskedLineReveal } from "@/components/site/MotionPrimitives";
import { PageHero } from "@/components/site/PageHero";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { SITE_URL, company } from "@/lib/content";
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
  const { data: posts } = useSuspenseQuery(postsQuery);

  return (
    <div className="overflow-x-clip">
      <PageHero
        tone="ink"
        eyebrow="Insights"
        label="Insights · Regulatory journal"
        title={
          <>
            <MaskedLineReveal className="text-white">Regulatory briefings &amp;</MaskedLineReveal>{" "}
            <MaskedLineReveal delayMs={90} className="italic text-[#F5B335]">
              practice notes.
            </MaskedLineReveal>
          </>
        }
      >
        UAE regulatory briefings for compliance teams, from AML/CFT risk assessments to inspection
        readiness.
      </PageHero>

      <div className="relative isolate overflow-x-clip bg-[#F6F8FC]">
        <SilkBackdrop
          variant="light"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        />

        <div className="mx-auto max-w-[1280px] px-6 py-14 lg:px-10 lg:py-20">
          <InsightsMasonry cmsPosts={posts} />

          {/* Light editorial closing bridge — avoids double dark wall onto SiteFooter */}
          <aside className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[14px] border border-[#CBD5E1] border-l-4 border-l-[#F5B335] bg-white/95 p-7 md:flex-row md:items-center lg:p-9">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#0C1440]">
                Need a briefing for your board or compliance committee?
              </h2>
              <p className="mt-2 max-w-2xl font-jakarta text-sm leading-relaxed text-[#475569]">
                Our senior practitioners deliver private regulatory updates in Dubai, Abu Dhabi and
                online ({company.coverage}).
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex min-h-[48px] shrink-0 -skew-x-[14deg] items-center rounded-[3px] bg-[#0C1440] px-6 text-white transition-colors hover:bg-[#1E2A68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1440]"
            >
              <span className="flex skew-x-[14deg] items-center gap-2 font-jakarta text-sm font-semibold">
                Request a bespoke regulatory briefing
                <ArrowUpRight size={15} aria-hidden />
              </span>
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
