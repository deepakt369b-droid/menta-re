import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "@/components/icons/nvidia";
import { CoverflowStage } from "@/components/gallery/CoverflowStage";
import type { GalleryDeckItem } from "@/components/gallery/DetailDrawer";
import { MaskedLineReveal } from "@/components/site/MotionPrimitives";
import { PageHero } from "@/components/site/PageHero";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import { engagementShowcase, SITE_URL } from "@/lib/content";
import { listGallery } from "@/lib/public.functions";
import { pageMeta } from "@/lib/seo";

const galleryQuery = queryOptions({
  queryKey: ["gallery"],
  queryFn: async () => {
    try {
      return await listGallery();
    } catch {
      return [];
    }
  },
});

const FALLBACK_GALLERY_IMAGES: readonly string[] = [
  "/images/placeholders/gallery-01.webp",
  "/images/placeholders/gallery-02.webp",
  "/images/placeholders/gallery-03.webp",
  "/images/placeholders/gallery-04.webp",
  "/images/placeholders/gallery-05.webp",
  "/images/placeholders/gallery-06.webp",
  "/images/placeholders/gallery-07.webp",
  "/images/placeholders/gallery-08.webp",
];

function buildCanonicalGalleryDeck(): GalleryDeckItem[] {
  return engagementShowcase.map((programme, idx) => ({
    id: `programme-${idx + 1}`,
    title: programme.title,
    category: programme.category,
    caption: programme.caption,
    format: `${programme.mode} · Tailored on request`,
    audience: [...programme.audience],
    modules: [...programme.modules],
    image: {
      src: FALLBACK_GALLERY_IMAGES[idx] ?? FALLBACK_GALLERY_IMAGES[0]!,
      alt: `${programme.title} — illustrative UAE financial & boardroom scene`,
      width: 1200,
      height: 800,
      illustrative: true,
    },
  }));
}

export function mergeGalleryDeckItems(
  cmsItems: readonly {
    id: string;
    title: string;
    category: string;
    caption: string | null;
    format: string | null;
    image_url: string;
    alt: string | null;
    event_date?: string | null;
    location?: string | null;
  }[],
): GalleryDeckItem[] {
  const validCms = cmsItems.filter((item) => item.image_url?.trim());
  if (validCms.length === 0) return buildCanonicalGalleryDeck();

  return validCms.map((item) => {
    const matchingProgramme = engagementShowcase.find(
      (p) => p.title.toLowerCase() === item.title.trim().toLowerCase(),
    );
    return {
      id: item.id,
      title: item.title,
      category: item.category,
      caption: item.caption?.trim() || matchingProgramme?.caption || "",
      format: item.format?.trim() || (matchingProgramme ? `${matchingProgramme.mode}` : "Bespoke Session"),
      eventDate: item.event_date ?? null,
      location: item.location ?? null,
      audience: matchingProgramme ? [...matchingProgramme.audience] : [],
      modules: matchingProgramme ? [...matchingProgramme.modules] : [],
      image: {
        src: item.image_url.trim(),
        alt: item.alt?.trim() || item.title,
        width: 1200,
        height: 800,
        illustrative: false,
      },
    };
  });
}

export const Route = createFileRoute("/gallery")({
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  head: () => ({
    meta: pageMeta(
      "UAE AML Training, Board Briefings & Workshops | Méntämark",
      "UAE AML/CFT training for boards, MLROs and front-line teams, plus inspection readiness workshops and advisory briefings. View the programmes.",
      {
        image: `${SITE_URL}/images/og/og-gallery.jpg`,
        imageAlt: "Training & Engagements — Méntämark Global Consulting",
      },
    ),
    links: [{ rel: "canonical", href: `${SITE_URL}/gallery` }],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const { data } = useSuspenseQuery(galleryQuery);
  const deckItems = mergeGalleryDeckItems(data);

  return (
    <div className="overflow-x-clip">
      <PageHero
        tone="ink"
        eyebrow="Gallery"
        label="Training & engagements"
        title={
          <>
            <MaskedLineReveal className="text-white">Board briefings,</MaskedLineReveal>{" "}
            <MaskedLineReveal delayMs={90} className="italic text-[#F5B335]">
              training &amp; workshops.
            </MaskedLineReveal>
          </>
        }
      >
        UAE AML training and advisory sessions for boards, MLROs, front-line teams and DNFBPs.
      </PageHero>

      <div className="relative isolate overflow-x-clip bg-[#F6F8FC]">
        <SilkBackdrop
          variant="light"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        />

        <CoverflowStage items={deckItems} />

        {/* Clean alabaster closing bridge — no double dark wall onto dark SiteFooter */}
        <div className="relative z-10 mx-auto max-w-[1280px] px-6 pb-16 lg:px-10 lg:pb-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[14px] border border-[#CBD5E1] border-l-4 border-l-[#F5B335] bg-white/90 p-7 sm:flex-row sm:items-center lg:p-9">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#0C1440]">
                Planning a board briefing or MLRO workshop?
              </h2>
              <p className="mt-1.5 font-jakarta text-sm text-[#475569]">
                Every training programme is tailored to your sector, rulebook, and inspection scope.
              </p>
            </div>
            <Link
              to="/contact"
              className="group inline-flex min-h-[48px] shrink-0 -skew-x-[14deg] items-center rounded-[3px] bg-[#0C1440] px-6 text-white transition-colors hover:bg-[#1E2A68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1440]"
            >
              <span className="flex skew-x-[14deg] items-center gap-2 font-jakarta text-sm font-semibold">
                Schedule a session
                <ArrowUpRight size={15} aria-hidden />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
