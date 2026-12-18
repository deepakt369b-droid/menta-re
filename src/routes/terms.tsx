import { createFileRoute } from "@tanstack/react-router";
import {
  LegalDocumentLayout,
  type LegalSectionSpec,
} from "@/components/legal/LegalDocumentLayout";
import { SITE_URL, company } from "@/lib/content";
import { pageMeta, serializeJsonLd } from "@/lib/seo";

const TITLE = "Terms & Conditions & Advisory Disclaimer | Méntämark UAE";
const DESCRIPTION =
  "Terms of website use, independent advisory disclaimer, intellectual property, and UAE governing law for Méntämark Global Consulting FZC LLC.";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Terms & Conditions", item: `${SITE_URL}/terms` },
  ],
};

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: pageMeta(TITLE, DESCRIPTION, {
      image: `${SITE_URL}/images/og/og-home.jpg`,
      imageAlt: "Méntämark Global Consulting Terms & Conditions",
    }),
    links: [{ rel: "canonical", href: `${SITE_URL}/terms` }],
    scripts: [{ type: "application/ld+json", children: serializeJsonLd(breadcrumbLd) }],
  }),
  component: TermsPage,
});

const TERMS_SECTIONS: readonly LegalSectionSpec[] = [
  {
    id: "introduction-acceptance",
    heading: "Introduction & Acceptance",
    paragraphs: [
      `These Terms & Conditions govern your access to and use of ${SITE_URL}, operated by ${company.name} ("Méntämark", "we", "our"), registered at ${company.location}.`,
      "By accessing or browsing this website, or submitting an enquiry through its forms, you agree to be bound by these Terms & Conditions and our Privacy Policy.",
    ],
  },
  {
    id: "independent-advisory-disclaimer",
    heading: "Independent Advisory & Regulatory Disclaimer",
    callout: {
      label: "Institutional Independence & Scope Notice",
      body: company.disclaimer,
      note: company.outsourcingDisclaimer,
    },
    paragraphs: [
      "Nothing published on this website constitutes formal legal advice, an official supervisory ruling, or a guarantee of regulatory approval, licensing, or inspection outcome from CBUAE, CMA, DFSA, FSRA, VARA, the Ministry of Economy, the Ministry of Justice, the UAE FIU, or the EOCN.",
    ],
  },
  {
    id: "informational-content",
    heading: "Informational Content & No Client-Advisor Relationship",
    paragraphs: [
      "All practice notes, regulatory summaries, service descriptions, and training outlines published on this website are provided for general informational purposes only.",
      "Viewing this website, requesting a scope proposal, or submitting an initial consultation enquiry does not create an advisory, audit, outsourced compliance, or fiduciary client relationship. A formal engagement commences only after completion of our conflict-of-interest and independence screening and execution of a written Engagement Letter signed by both parties.",
    ],
  },
  {
    id: "intellectual-property",
    heading: "Intellectual Property",
    paragraphs: [
      `All trademarks, logos, editorial copy, regulatory briefing materials, training outlines, visual assets, and software code appearing on ${SITE_URL} are the property of ${company.name} or its licensors and are protected under applicable UAE and international intellectual property laws.`,
      "You may view, download, or print pages from this website solely for internal business evaluation of Méntämark's services. You may not republish, redistribute, mirror, or commercially exploit any site content without prior written permission.",
    ],
  },
  {
    id: "confidentiality-enquiries",
    heading: "Confidentiality & Website Enquiries",
    paragraphs: [
      "Initial consultation requests and scope enquiries submitted via our website are treated confidentially and reviewed solely by authorised Méntämark personnel for scoping and conflict-checking purposes.",
      "Please do not transmit sensitive underlying customer KYC files, transaction logs, suspicious transaction report (STR/SAR/PSTR) drafts, or confidential supervisory inspection notices through public website enquiry forms prior to formal engagement onboarding and secure channel establishment.",
    ],
  },
  {
    id: "permitted-use",
    heading: "Permitted Use & Third-Party Links",
    paragraphs: [
      "You agree to use this website solely for lawful business purposes. Automated scraping, vulnerability probing, rate-limit circumvention, or interference with website security controls is strictly prohibited.",
      "This website may reference or link to third-party regulatory authorities and official publications for convenience. Méntämark does not control and is not responsible for the availability or content of external websites.",
    ],
  },
  {
    id: "limitation-of-liability",
    heading: "Limitation of Liability",
    paragraphs: [
      "While we take care to keep website materials accurate and current, regulatory frameworks evolve continuously and all website content is provided on an \"as is\" informational basis without warranties of completeness or fitness for a particular regulatory filing.",
      `To the maximum extent permitted by applicable UAE law, ${company.name} shall not be liable for any direct, indirect, incidental, or consequential loss arising from reliance on general informational content published on this website prior to a signed Engagement Letter.`,
    ],
  },
  {
    id: "governing-law",
    heading: "Governing Law & Jurisdiction",
    paragraphs: [
      "These Terms & Conditions and any dispute arising out of or in connection with website access shall be governed by and construed in accordance with the applicable federal laws of the United Arab Emirates and the laws and regulations applicable in the Emirate of Sharjah / Sharjah Publishing City (SPC) Free Zone.",
    ],
  },
  {
    id: "contact-information",
    heading: "Contact Information",
    paragraphs: [
      `For questions regarding these Terms & Conditions or prospective advisory engagements, please contact ${company.name} at ${company.location}:`,
    ],
    bullets: [
      `Email: ${company.email}`,
      ...company.phones.map((p) => `Telephone: ${p.label}`),
      `Website: ${SITE_URL}`,
    ],
  },
];

function TermsPage() {
  return (
    <LegalDocumentLayout
      breadcrumbLabel="Terms & Conditions"
      eyebrow="Legal & Engagement Terms"
      titlePrefix="Terms &"
      titleAccent="Conditions."
      lead="Terms governing access to mentamark.com, our independent regulatory advisory disclaimer, and pre-engagement principles."
      lastUpdated="December 2026"
      navAriaLabel="Terms and conditions sections"
      sections={TERMS_SECTIONS}
      crossLink={{
        heading: "How we protect your enquiry data",
        description:
          "Read our UAE PDPL-aligned Privacy Policy covering data collection, retention, and your rights.",
        label: "Privacy Policy",
        to: "/privacy",
      }}
    />
  );
}
