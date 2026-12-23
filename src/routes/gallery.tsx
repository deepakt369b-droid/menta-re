import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useRef } from "react";
import type { GalleryDeckItem } from "@/components/gallery/DetailDrawer";
import { ProgrammeReel } from "@/components/gallery/ProgrammeReel";
import { PageCta } from "@/components/site/PageCta";
import { PageHero } from "@/components/site/PageHero";
import { engagementShowcase, SITE_URL } from "@/lib/content";
import { useScrollMotion } from "@/lib/motion";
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
  "/images/stock/gallery-01.webp",
  "/images/stock/gallery-02.webp",
  "/images/stock/gallery-03.webp",
  "/images/stock/gallery-04.webp",
  "/images/stock/gallery-05.webp",
  "/images/stock/gallery-06.webp",
  "/images/stock/gallery-07.webp",
  "/images/stock/gallery-08.webp",
];

function buildCanonicalGalleryDeck(): GalleryDeckItem[] {
  return engagementShowcase.map((programme, idx) => ({
    id: `programme-${idx + 1}`,
    title: programme.title,
    category: programme.category,
    caption: programme.caption,
    format: `${programme.mode}, tailored on request`,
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
      format:
        item.format?.trim() ||
        (matchingProgramme ? `${matchingProgramme.mode}` : "Bespoke Session"),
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
  const ref = useRef<HTMLDivElement>(null);
  useScrollMotion(ref);
  const { data } = useSuspenseQuery(galleryQuery);
  const deckItems = mergeGalleryDeckItems(data);

  return (
    <div ref={ref} className="overflow-x-clip">
      <PageHero crumb="Gallery" title="Board briefings, training and workshops">
        UAE AML training and advisory sessions for boards, MLROs, front-line teams and DNFBPs.
      </PageHero>
      <ProgrammeReel items={deckItems} />
      <PageCta title="Planning a board briefing or MLRO workshop?" action="Schedule a session">
        Every training programme is tailored to your sector, rulebook and inspection scope.
      </PageCta>
    </div>
  );
}
