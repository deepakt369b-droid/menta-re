import type { ChapterPhoto } from "@/components/site/PhotoChapter";

/** Focal points are set for both the tall desktop frame and the wide phone frame. */
export const SERVICE_VISUALS: Record<string, ChapterPhoto> = {
  "service-01": {
    src: "/images/services/compliance-advisory.webp",
    alt: "Several people in suits holding one large white gear together",
    width: 1600,
    height: 1068,
    position: "50% 50%",
  },
  "service-02": {
    src: "/images/services/outsourced-compliance.webp",
    alt: "Two men at a desk with market screens behind them",
    width: 1600,
    height: 2400,
    position: "75% 50%",
  },
  "service-03": {
    src: "/images/services/risk-advisory.webp",
    alt: "Dubai skyline at night reflected in the water",
    width: 1280,
    height: 720,
    position: "55% 50%",
  },
  "service-04": {
    src: "/images/services/mandatory-training.webp",
    alt: "A group of office colleagues standing together",
    width: 1600,
    height: 1067,
    position: "100% 40%",
  },
  "service-05": {
    src: "/images/services/internal-audit.webp",
    alt: "Two people pointing at printed charts on a desk",
    width: 1600,
    height: 697,
    position: "50% 50%",
  },
  "service-06": {
    src: "/images/services/aml-aup-audits.webp",
    alt: "A woman working alone at a boardroom table",
    width: 1200,
    height: 800,
    position: "55% 50%",
  },
  "service-07": {
    src: "/images/services/gap-remediation.webp",
    alt: "Glass office building reflecting its neighbours",
    width: 1200,
    height: 800,
    position: "55% 50%",
  },
  "service-08": {
    src: "/images/services/regulatory-validations.webp",
    alt: "Glass tower seen from street level",
    width: 1200,
    height: 800,
    position: "40% 50%",
  },
};

/** Route slug to section id, so /services/$slug can use the same photograph. */
export const SERVICE_ID_BY_SLUG: Record<string, string> = {
  "aml-cft-cpf-compliance-advisory": "service-01",
  "outsourced-compliance-function": "service-02",
  "risk-assessment-advisory": "service-03",
  "mandatory-training": "service-04",
  "internal-audit": "service-05",
  "aml-aup-audits": "service-06",
  "gap-assessments-remediation": "service-07",
  "regulatory-validations": "service-08",
};
