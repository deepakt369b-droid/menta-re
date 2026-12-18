import { createFileRoute } from "@tanstack/react-router";
import {
  LegalDocumentLayout,
  type LegalSectionSpec,
} from "@/components/legal/LegalDocumentLayout";
import { SITE_URL, company } from "@/lib/content";
import { pageMeta, serializeJsonLd } from "@/lib/seo";

const TITLE = "Privacy Policy & UAE Data Protection | Méntämark Consulting";
const DESCRIPTION =
  "How Méntämark Global Consulting FZC LLC collects, safeguards, and processes enquiry data under UAE Federal Decree-Law No. 45 of 2021 (PDPL).";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Privacy Policy", item: `${SITE_URL}/privacy` },
  ],
};

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: pageMeta(TITLE, DESCRIPTION, {
      image: `${SITE_URL}/images/og/og-home.jpg`,
      imageAlt: "Méntämark Global Consulting Privacy Policy",
    }),
    links: [{ rel: "canonical", href: `${SITE_URL}/privacy` }],
    scripts: [{ type: "application/ld+json", children: serializeJsonLd(breadcrumbLd) }],
  }),
  component: PrivacyPage,
});

const PRIVACY_SECTIONS: readonly LegalSectionSpec[] = [
  {
    id: "scope-controller",
    heading: "Scope & Data Controller",
    paragraphs: [
      `This Privacy Policy explains how ${company.name} ("Méntämark", "we", "our") collects, uses, stores, and protects personal data when you visit ${SITE_URL} or submit an advisory enquiry.`,
      `The data controller responsible for your personal data is ${company.name}, registered at ${company.location}. Our data handling practices are aligned with UAE Federal Decree-Law No. 45 of 2021 on the Protection of Personal Data (UAE PDPL) and applicable executive regulations.`,
    ],
  },
  {
    id: "information-collected",
    heading: "Information We Collect",
    subsections: [
      {
        heading: "Enquiry & scope proposal details",
        body: [
          "When you complete our consultation questionnaire, scope proposal modal, or contact us directly, we collect the details you provide: your full name, work email address, telephone number, organisation name, entity sector, UAE regulatory jurisdiction, selected service discipline, and enquiry message.",
        ],
      },
      {
        heading: "Technical & security records",
        body: [
          "To maintain website availability and prevent automated abuse, our server infrastructure processes minimal technical metadata such as HTTP request headers, browser user agent, and a salted cryptographic hash of the connecting IP address for short-window rate limiting. Raw IP addresses are not stored in our enquiry database.",
        ],
      },
    ],
  },
  {
    id: "how-we-use-data",
    heading: "How We Use Personal Data",
    paragraphs: [
      "We process personal data solely on legitimate business, pre-contractual, and security grounds:",
    ],
    bullets: [
      "Evaluating your advisory or assurance request and preparing a scoped consultation response",
      "Conducting pre-engagement conflict-of-interest and regulatory independence checks prior to issuing an Engagement Letter",
      "Protecting enquiry endpoints from automated spam and denial-of-service abuse using rate limiting and Cloudflare Turnstile verification where enabled",
      "Communicating directly regarding scheduled briefings, requested proposals, or statutory legal obligations",
    ],
  },
  {
    id: "analytics-cookies",
    heading: "Analytics & Cookies",
    paragraphs: [
      "Public browsing on mentamark.com does not set advertising or cross-site tracking cookies. Essential HTTP-only session cookies are issued exclusively to authorised CMS administrators who sign in to manage site content.",
      "Where optional first-party measurement IDs (such as Google Analytics 4 or Google Tag Manager) are explicitly configured by site administrators, measurement scripts load only with validated container or measurement identifiers—never unvalidated third-party code.",
    ],
  },
  {
    id: "storage-security",
    heading: "Data Storage, Security & Third-Party Processors",
    paragraphs: [
      "Enquiry submissions are persisted in encrypted server-side storage (Cloudflare D1 or secured SQLite infrastructure depending on deployment environment) and protected by strict transport encryption (HTTPS/TLS), security response headers, and role-based access controls.",
      "We never sell, rent, or trade personal data. Limited data may be processed on our behalf by contracted infrastructure, hosting, bot-protection (Cloudflare Turnstile), and transactional email delivery providers solely to deliver and secure the website and respond to your enquiry.",
    ],
  },
  {
    id: "retention-transfers",
    heading: "Data Retention & International Transfers",
    paragraphs: [
      "Enquiry records are retained only for as long as necessary to respond to your request, complete pre-engagement conflict checks, or fulfil applicable UAE statutory and professional record-keeping obligations, after which records are securely deleted or anonymised.",
      "Because our infrastructure operates on edge and cloud nodes, technical routing or transactional email dispatch may involve cross-border processing subject to contractual confidentiality and security safeguards consistent with the UAE PDPL.",
    ],
  },
  {
    id: "data-rights",
    heading: "Your Data Rights",
    paragraphs: [
      "Subject to applicable UAE PDPL provisions and statutory exceptions, you have the right to:",
    ],
    bullets: [
      "Request access to the personal data we hold about you",
      "Request correction of inaccurate or incomplete contact details",
      "Request erasure or restriction of your enquiry records where no overriding legal obligation requires retention",
      "Withdraw consent to optional communications or object to processing at any time",
    ],
  },
  {
    id: "contact-updates",
    heading: "Contact & Policy Updates",
    paragraphs: [
      `To exercise any data protection right or raise a privacy question, contact us at ${company.email} or call ${company.phone}.`,
      "We may update this Privacy Policy periodically to reflect regulatory guidance or operational changes. Any updated version takes effect upon publication on this page. Please also review our Terms & Conditions for website use and advisory scope principles.",
    ],
  },
];

function PrivacyPage() {
  return (
    <LegalDocumentLayout
      breadcrumbLabel="Privacy Policy"
      eyebrow="Legal & Data Governance"
      titlePrefix="Privacy"
      titleAccent="Policy."
      lead="How Méntämark Global Consulting FZC LLC collects, processes, and safeguards personal data in alignment with UAE Federal Decree-Law No. 45 of 2021 (PDPL)."
      lastUpdated="December 2026"
      navAriaLabel="Privacy policy sections"
      sections={PRIVACY_SECTIONS}
      crossLink={{
        heading: "Review our engagement & website terms",
        description:
          "Read our independent advisory disclaimer, pre-engagement terms, and UAE governing law.",
        label: "Terms & Conditions",
        to: "/terms",
      }}
    />
  );
}
