import { services, type Service } from "./content";

export type ServiceGroup = {
  name: string;
  slugs: readonly string[];
  /** Stock photograph; see public/images/CREDITS.md. */
  image: { src: string; alt: string; /** object-position for tall crops */ position: string };
};

/** The four disciplines shown on the home page. Every service sits in exactly one. */
export const serviceGroups: readonly ServiceGroup[] = [
  {
    name: "Compliance advisory",
    image: {
      src: "/images/home/compliance.webp",
      alt: "A clipboard being passed across an office desk",
      position: "30% 50%",
    },
    slugs: ["aml-cft-cpf-compliance-advisory", "outsourced-compliance-function"],
  },
  {
    name: "Risk advisory",
    slugs: ["risk-assessment-advisory", "gap-assessments-remediation"],
    image: {
      src: "/images/home/risk.webp",
      alt: "Three people talking through documents",
      position: "62% 50%",
    },
  },
  {
    name: "Audit and assurance",
    image: {
      src: "/images/home/audit.webp",
      alt: "A presentation to a meeting room",
      position: "18% 50%",
    },
    slugs: ["internal-audit", "aml-aup-audits", "regulatory-validations"],
  },
  {
    name: "Training",
    slugs: ["mandatory-training"],
    image: {
      src: "/images/home/training.webp",
      alt: "A classroom training session",
      position: "100% 50%",
    },
  },
];

export const servicesIn = (group: ServiceGroup): Service[] =>
  group.slugs.flatMap((slug) => services.filter((service) => service.slug === slug));
