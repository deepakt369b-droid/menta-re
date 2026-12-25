/** Factual company content sourced exclusively from the Méntämark Company Profile. */
import type { NIconName } from "@/components/icons/nvidia";

export const SITE_URL = "https://mentamark.com";

export const company = {
  name: "Méntämark Global Consulting FZC LLC",
  short: "Méntämark",
  location: "SPC Free Zone, Sharjah, United Arab Emirates",
  coverage: "UAE Mainland, Commercial Free Zones, DIFC & ADGM, GCC & Beyond",
  email: "info@mentamark.com",
  phone: "+971 56 181 9482",
  phoneHref: "+971561819482",
  phones: [
    { label: "+971 56 181 9482", href: "+971561819482" },
    { label: "+971 50 139 3285", href: "+971501393285" },
    { label: "+971 52 367 4345", href: "+971523674345" },
  ],
  url: SITE_URL,
  positioning: "Compliance is easy to claim. Evidence is harder to demonstrate.",
  closing: "When scrutiny comes, be ready. Let's build compliance that stands up to scrutiny.",
  reach: "United Arab Emirates (Mainland, Commercial Free Zones, DIFC & ADGM), GCC and beyond",
  disclaimer:
    "Méntämark Global Consulting is an independent advisory and assurance firm. We do not provide legal opinions, regulatory approvals, regulatory representations, or any service intended to circumvent applicable laws, regulations, supervisory expectations or enforcement actions. Our role is to assist organisations in strengthening governance, compliance, risk management and control frameworks in accordance with applicable regulatory requirements and international standards.",
  outsourcingDisclaimer:
    "Availability of outsourced compliance, MLRO support and compliance management services is subject to applicable regulatory requirements, outsourcing frameworks and supervisory restrictions governing the relevant sector.",
  intro:
    "Méntämark Global Consulting is a practical compliance and risk advisory firm. We help Financial Institutions (FIs) and Designated Non-Financial Businesses and Professions (DNFBPs) meet the UAE's compliance rules, which are complex and change often.",
  tagline:
    "Helping UAE Businesses Stay Compliant, Inspection-Ready and Protected from Regulatory Risk",
  /** Home hero: the profile headline and one support line. */
  heroHeadline:
    "Helping UAE businesses stay compliant, inspection-ready and protected from regulatory risk",
  heroSupport: "Regulatory compliance advisory for UAE financial institutions and DNFBPs.",
  /** "Who we are" paragraphs, verbatim from the Company Profile. */
  about: [
    "Méntämark Global Consulting is a practical compliance and risk advisory firm. We help Financial Institutions (FIs) and Designated Non-Financial Businesses and Professions (DNFBPs) meet the UAE's compliance rules, which are complex and change often.",
    "Our team includes a former Central Bank examiner and senior practitioners from banking, exchange houses, fintech and audit. We know what supervisors look for and how firms work day to day, so we can turn regulatory obligations into a compliance programme your staff can keep running. You can ask us for advice, an independent review or a fully outsourced compliance function.",
  ],
  plainIntro:
    "Practical compliance advisory for financial institutions and designated non-financial businesses across mainland UAE, commercial free zones, DIFC and ADGM.",
  proofPoints: [
    {
      value: "70+",
      label: "Combined senior years in regulation, banking and audit",
    },
    { value: "Ex-Regulator", label: "Advisory led by a former Central Bank examiner" },
    {
      value: "End-to-End",
      label: "One team, from first advisory to independent audit",
    },
  ],
  vision:
    "To be the UAE's trusted partner for compliance and sustainable growth. We want to make complex regulation clear and risk-based, and to be known for integrity, insight and results.",
  mission:
    "To help regulated organisations build compliance frameworks that are proportionate to their risk, meet supervisory expectations, protect the integrity of the financial system, combat financial crime and support sustainable growth.",
  values: ["Integrity", "Independence", "Expertise", "Practicality", "Confidentiality"],
  /** Social profiles — PLACEHOLDER "#" links until the client supplies real
      URLs; rendered as visible buttons in the footer by explicit request. */
  socials: [
    { label: "LinkedIn", href: "#", icon: "linkedin" },
    { label: "X (Twitter)", href: "#", icon: "x" },
    { label: "Instagram", href: "#", icon: "instagram" },
    { label: "YouTube", href: "#", icon: "youtube" },
  ] as { label: string; href: string; icon: "linkedin" | "x" | "instagram" | "youtube" }[],
};

export type Service = {
  no: string;
  slug: string;
  title: string;
  summary: string;
  /** Search-result description, 155 characters or fewer. */
  metaDescription: string;
  /** Plain-language description for expanded view */
  plainSummary: string;
  /** Who benefits most from this service (sector names) */
  whoItsFor: string[];
  /** Concrete outcome the client can expect */
  outcome: string;
  /** Related services by slug */
  relatedServices: string[];
  /** Regulator authorities relevant to this service */
  regulators: string[];
  items: string[];
  steps?: string[];
};

export const services: Service[] = [
  {
    no: "01",
    slug: "aml-cft-cpf-compliance-advisory",
    title: "AML/CFT/CPF Compliance Advisory",
    metaDescription:
      "AML/CFT/CPF policies, risk ratings, transaction monitoring, goAML reporting and MLRO support for UAE financial institutions and DNFBPs.",
    summary: "Frameworks, policies and expert guidance.",
    plainSummary:
      "We build your AML and sanctions framework: policies, customer risk ratings, transaction monitoring, goAML reporting and support for your MLRO. Inspectors usually start with these documents, so we write them to be ready when the notice arrives.",
    whoItsFor: [
      "Banks",
      "Exchange houses",
      "Fintechs",
      "Payment service providers",
      "Insurance companies",
    ],
    outcome:
      "A compliance programme written for your business model and risk profile, ready for your regulator to read.",
    relatedServices: [
      "outsourced-compliance-function",
      "gap-assessments-remediation",
      "regulatory-validations",
    ],
    regulators: ["CBUAE", "CMA", "DFSA", "FSRA", "VARA", "MoE", "MoJ", "UAE FIU"],
    items: [
      "Policies, procedures and manuals",
      "CDD/EDD, KYC and customer risk-rating frameworks",
      "Sanctions and TFS programmes",
      "Transaction monitoring scenarios and thresholds",
      "goAML reporting, STR/SAR quality and MLRO support",
      "Regulatory correspondence and licensing support",
    ],
  },
  {
    no: "02",
    slug: "outsourced-compliance-function",
    title: "Outsourced Compliance",
    metaDescription:
      "Outsourced compliance in the UAE: onboarding reviews, screening alerts, suspicious transaction reports, Board reporting and regulator contact.",
    summary: "We run day-to-day compliance for you.",
    plainSummary:
      "We run your day-to-day compliance work: onboarding reviews, screening alerts, suspicious transaction reports, Board reporting and contact with your regulator. You get a senior compliance team without hiring one.",
    whoItsFor: ["Fintechs", "Exchange houses", "Corporate service providers", "DNFBPs"],
    outcome:
      "Day-to-day compliance cover, with issues escalated to your Board or senior management.",
    relatedServices: ["aml-cft-cpf-compliance-advisory", "mandatory-training"],
    regulators: ["CBUAE", "DFSA", "FSRA", "VARA", "MoE"],
    items: [
      "Full day-to-day compliance management",
      "Onboarding reviews, CDD/EDD and periodic reviews",
      "Screening, alert handling and investigations",
      "SAR/STR/PSTR reporting via goAML",
      "MLRO, Board and senior management reporting",
      "Regulatory liaison and inspection support",
    ],
  },
  {
    no: "03",
    slug: "risk-assessment-advisory",
    title: "Risk Assessment & Advisory",
    metaDescription:
      "Money laundering, terrorist and proliferation financing risk assessment for UAE firms, from inherent risk through controls to residual risk.",
    summary: "Enterprise-wide, PF and sanctions risk.",
    plainSummary:
      "We map your exposure to money laundering, terrorist financing and proliferation financing in three steps: inherent risk, the controls you have in place, and the residual risk that remains. Your team can use the assessment for day-to-day decisions and show it to inspectors.",
    whoItsFor: [
      "Banks",
      "Finance companies",
      "Virtual asset service providers",
      "Securities firms",
    ],
    outcome: "A documented, evidence-backed risk assessment you can show to any supervisor.",
    relatedServices: ["gap-assessments-remediation", "aml-cft-cpf-compliance-advisory"],
    regulators: ["CBUAE", "CMA", "VARA", "DFSA"],
    items: [
      "Enterprise-wide ML/TF risk assessment",
      "Proliferation Financing risk assessment (UAE regulatory requirement)",
      "Sanctions risk assessment",
      "Customer risk-rating",
      "New product & technology risk assessment",
      "Risk appetite frameworks",
    ],
    steps: ["Inherent risk", "Control effectiveness", "Residual risk"],
  },
  {
    no: "04",
    slug: "mandatory-training",
    title: "Mandatory Training",
    metaDescription:
      "AML/CFT training for UAE Boards, MLROs and front-line staff, using your sector's typologies, with attendance records and certificates.",
    summary: "Tailored, evidenced AML/CFT training.",
    plainSummary:
      "Front-line staff need to know what suspicious activity looks like in your business. Our training uses your sector's typologies, UAE law and real cases, and runs in a classroom, online or both, for everyone from Board members to new joiners.",
    whoItsFor: ["Banks", "Exchange houses", "Fintechs", "Real estate brokers", "Lawyers"],
    outcome:
      "Attendance records, assessments and certificates that show your staff have met their training obligations.",
    relatedServices: ["outsourced-compliance-function", "aml-cft-cpf-compliance-advisory"],
    regulators: ["CBUAE", "MoE", "MoJ", "DFSA"],
    items: [
      "Sector typologies and UAE legislative updates",
      "Case studies and assessments",
      "Attendance records and certificates",
      "Classroom, virtual and blended delivery",
      "Tiers: Board & Senior Management, MLRO & Compliance Teams, Front-line & Operations, New Joiners",
    ],
  },
  {
    no: "05",
    slug: "internal-audit",
    title: "Internal Audit",
    metaDescription:
      "Risk-based internal audit for UAE financial firms: audit plans, control testing and Board reporting with root causes and action plans.",
    summary: "Risk-based assurance over controls.",
    plainSummary:
      "We plan risk-based audits, test your controls and report findings to the Board with root causes and action plans your team can deliver.",
    whoItsFor: ["Banks", "Finance companies", "Exchange houses", "Insurance companies"],
    outcome:
      "An internal audit programme your Board can rely on, built around what your supervisor expects.",
    relatedServices: ["aml-aup-audits", "gap-assessments-remediation"],
    regulators: ["CBUAE", "CMA", "DFSA"],
    items: [
      "Risk-based internal audit plans",
      "Outsourced and co-sourced internal audit",
      "Testing aligned with IIA Global Internal Audit Standards",
      "Governance, compliance, operational and financial controls",
      "Audit Committee and Board reporting: risk-rated findings, root-cause analysis, management action plans",
    ],
  },
  {
    no: "06",
    slug: "aml-aup-audits",
    title: "AML AUP & Independent Audits",
    metaDescription:
      "Independent AML audits and Agreed-Upon Procedures reviews when a UAE supervisor asks: scoping, evidence collection and the final report.",
    summary: "Independent agreed-upon procedures.",
    plainSummary:
      "When a supervisor asks for an independent AML audit or an Agreed-Upon Procedures review, we handle scoping, evidence collection and the final report.",
    whoItsFor: ["Banks", "Exchange houses", "Fintechs", "DNFBPs"],
    outcome: "An independent audit or AUP report ready to send to your supervisor.",
    relatedServices: ["internal-audit", "regulatory-validations", "gap-assessments-remediation"],
    regulators: ["CBUAE", "MoE", "DFSA", "FSRA"],
    items: [
      "Independent AML/CFT audits required by supervisors",
      "Agreed-Upon Procedures (AUP) engagements",
      "Testing of CDD, screening, monitoring and reporting",
      "Record-keeping, governance and training reviews",
      "Clear, evidence-based reports for regulators",
    ],
  },
  {
    no: "07",
    slug: "gap-assessments-remediation",
    title: "Gap Assessments & Remediation",
    metaDescription:
      "Remediation after a UAE inspection: baseline review, gap analysis, action plan, implementation and evidence to close each finding.",
    summary: "Action plans against inspection findings.",
    plainSummary:
      "After an inspection we take on the whole remediation cycle: a baseline review, a gap list against the supervisor's expectations, a remediation plan, the changes themselves and the evidence you need to close each finding.",
    whoItsFor: ["Banks", "Fintechs", "Exchange houses", "Real estate brokers", "Lawyers"],
    outcome:
      "A remediation programme that takes each finding to closure, with evidence for your supervisor.",
    relatedServices: [
      "aml-cft-cpf-compliance-advisory",
      "aml-aup-audits",
      "regulatory-validations",
    ],
    regulators: ["CBUAE", "MoE", "MoJ", "VARA"],
    items: [
      "Baseline review",
      "Gap analysis",
      "Remedial action plan",
      "Implementation",
      "Closure & evidence-backed regulator response",
    ],
    steps: [
      "Baseline review",
      "Gap analysis",
      "Remedial action plan",
      "Implementation",
      "Closure & evidence-backed regulator response",
    ],
  },
  {
    no: "08",
    slug: "regulatory-validations",
    title: "Regulatory Validations",
    metaDescription:
      "Independent testing of transaction monitoring, sanctions screening, risk-rating models and data integrity for UAE regulated firms.",
    summary: "Independent testing of systems & models.",
    plainSummary:
      "We independently test your transaction monitoring, sanctions screening, risk-rating models, data integrity and look-back reviews, so you can show regulators that your controls work as documented.",
    whoItsFor: ["Banks", "Fintechs", "Exchange houses", "Securities firms"],
    outcome:
      "Documented evidence of control effectiveness you can rely on for inspections and internal assurance.",
    relatedServices: [
      "aml-cft-cpf-compliance-advisory",
      "gap-assessments-remediation",
      "internal-audit",
    ],
    regulators: ["CBUAE", "CMA", "DFSA"],
    items: [
      "Transaction monitoring validation",
      "Sanctions screening validation (list coverage & fuzzy matching)",
      "Customer risk-rating model",
      "Data integrity & lineage",
      "Look-back & file reviews",
      "Remediation closure validation",
    ],
  },
];

export type Jurisdiction = "UAE Mainland" | "DIFC & ADGM" | "Dubai VARA" | "Federal Mandates";

export type SectorCategory = {
  category: string;
  rows: { authority: string; jurisdiction: Jurisdiction; scope: string }[];
};

export const regulatoryMatrix: SectorCategory[] = [
  {
    category: "Financial Sector Supervisors",
    rows: [
      {
        authority: "CBUAE",
        jurisdiction: "UAE Mainland",
        scope: "Banks, exchange houses, finance companies, insurance, and payments",
      },
      {
        authority: "CMA",
        jurisdiction: "UAE Mainland",
        scope: "Capital Market Authority (securities and capital market firms)",
      },
      {
        authority: "DFSA / FSRA",
        jurisdiction: "DIFC & ADGM",
        scope: "Financial firms operating in the DIFC and ADGM",
      },
      {
        authority: "VARA",
        jurisdiction: "Dubai VARA",
        scope: "Virtual asset service providers (VASPs) in Dubai",
      },
    ],
  },
  {
    category: "DNFBP Supervisors",
    rows: [
      {
        authority: "Ministry of Economy",
        jurisdiction: "UAE Mainland",
        scope: "Real estate, precious metals & stones, auditors, accountants, and CSPs",
      },
      {
        authority: "Ministry of Justice",
        jurisdiction: "UAE Mainland",
        scope: "Lawyers and notaries",
      },
      {
        authority: "DFSA / FSRA",
        jurisdiction: "DIFC & ADGM",
        scope: "DNFBPs operating in the DIFC and ADGM",
      },
    ],
  },
  {
    category: "Cross-Cutting Obligations",
    rows: [
      {
        authority: "UAE FIU",
        jurisdiction: "Federal Mandates",
        scope: "STRs, SARs, PSTRs, and statutory reporting through goAML",
      },
      {
        authority: "EOCN",
        jurisdiction: "Federal Mandates",
        scope: "Targeted Financial Sanctions (TFS) and CPF obligations",
      },
      {
        authority: "NRA & FATF",
        jurisdiction: "Federal Mandates",
        scope: "National Risk Assessment findings and FATF standards",
      },
    ],
  },
];

type SectorCard = { title: string; icon: NIconName; focus: string };

/** Copy for /regulatory-landscape. Focus lines name the obligation, they claim no results. */
export const regulatoryPage = {
  title: "UAE Regulatory Landscape: CBUAE, CMA, VARA, DFSA | Méntämark",
  description:
    "See which UAE authority supervises your business: CBUAE, CMA, DFSA, FSRA, VARA and DNFBP regulators, plus FIU and EOCN duties. Talk to us.",
  lead: "See which authority supervises your business, and which federal obligations apply on top of it.",
  bridge: "Once you know which requirements apply, we help you put them into practice.",
  serveIntro:
    "We advise financial institutions and DNFBPs, and shape the work around what each sector's supervisor will test.",
  coverage: ["UAE Mainland", "Commercial Free Zones", "DIFC", "ADGM", "GCC & Beyond"],
  coverageLine:
    "Businesses and risks differ, but every regulated firm needs compliance that works.",
  serve: [
    {
      id: "fi",
      label: "Financial Institutions",
      sectors: [
        {
          title: "Banks",
          icon: "Bank",
          focus: "Enterprise-wide risk assessment, transaction monitoring and Board oversight.",
        },
        {
          title: "Payment Service Providers & Fintechs",
          icon: "Sliders",
          focus: "Digital onboarding controls, screening and product risk assessment.",
        },
        {
          title: "Finance Companies",
          icon: "Briefcase",
          focus: "Customer due diligence, credit-linked risk and internal audit.",
        },
        {
          title: "Exchange Houses",
          icon: "World",
          focus: "Cross-border remittance risk, sanctions screening and goAML reporting.",
        },
        {
          title: "Insurance Companies & Brokers",
          icon: "Shield",
          focus: "Policyholder and beneficiary due diligence, and intermediary oversight.",
        },
        {
          title: "Securities & Capital Market Firms",
          icon: "ScaleBalance",
          focus: "Client risk rating, source of funds and suspicious activity escalation.",
        },
        {
          title: "Virtual Asset Service Providers (VASPs)",
          icon: "LockClosed",
          focus: "Travel Rule compliance, wallet screening and virtual asset typologies.",
        },
      ] as SectorCard[],
    },
    {
      id: "dnfbp",
      label: "DNFBPs",
      sectors: [
        {
          title: "Real Estate Brokers & Agents",
          icon: "World",
          focus: "Buyer and seller due diligence, source of funds and transaction reporting.",
        },
        {
          title: "Dealers in Precious Metals & Stones (DPMS)",
          icon: "Eye",
          focus: "Cash and threshold reporting, supply chain checks and counterparty risk.",
        },
        {
          title: "Auditors & Accountants",
          icon: "DocumentCheckmark",
          focus: "Client acceptance, red-flag escalation and record-keeping.",
        },
        {
          title: "Corporate Service Providers (CSPs)",
          icon: "AccountCheck",
          focus: "Beneficial ownership verification, nominee risk and ongoing monitoring.",
        },
        {
          title: "Lawyers & Notaries",
          icon: "Pen",
          focus:
            "Scoping covered activities, client due diligence and suspicious activity reporting.",
        },
      ] as SectorCard[],
    },
  ],
};

export const sectors = {
  fi: [
    "Banks",
    "Exchange houses",
    "Finance companies",
    "Payment service providers & fintechs",
    "Insurance companies & brokers",
    "Securities & capital market firms",
    "Virtual asset service providers",
  ],
  dnfbp: [
    "Real estate brokers & agents",
    "Dealers in precious metals & stones",
    "Auditors & accountants",
    "Corporate service providers",
    "Lawyers & notaries",
  ],
};

export type EngagementStep = {
  title: string;
  /** NVIDIA GUI Icon shown beside the step. */
  icon: NIconName;
  text?: string;
  /** Expanded plain-language explanation */
  detail: string;
  /** Concrete deliverables the client receives */
  deliverables: string[];
  /** The question we typically ask at this stage */
  questionYouAnswer: string;
};

export const engagement: EngagementStep[] = [
  {
    title: "Understand",
    icon: "ChatSingle",
    text: "Your business model, products, customers and regulatory obligations.",
    detail:
      "We start by learning how your firm works: who your customers are, what you sell, how money moves and which supervisor you answer to. A senior consultant meets your leadership, reads your current documents and lists the obligations that come with your licence and jurisdiction.",
    deliverables: [
      "Regulatory obligation map for your entity",
      "Business model and risk profile summary",
      "Initial compliance posture snapshot",
    ],
    questionYouAnswer:
      "Which regulators oversee your operations and what are your primary compliance obligations?",
  },
  {
    title: "Assess",
    icon: "MagnifyingGlass",
    text: "Current frameworks, controls and data against regulatory expectations.",
    detail:
      "We then compare what you have with what your supervisor expects. We review policies, processes and systems, or set a baseline if they don't exist yet. We check two things: whether the controls are designed properly, and whether staff actually follow them.",
    deliverables: [
      "Gap analysis against applicable regulatory requirements",
      "Risk-rated findings with priority levels",
      "Assessment report shared with your team",
    ],
    questionYouAnswer:
      "What gaps exist between your current compliance posture and what your regulators require?",
  },
  {
    title: "Design",
    icon: "Pen",
    text: "Practical, proportionate solutions that fit how you operate.",
    detail:
      "We design controls sized to your business. A retail bank's framework won't fit a fintech or an exchange house, so we build from your risk profile and check each policy and procedure with the people who will run it.",
    deliverables: [
      "Remediation action plan with clear milestones",
      "Draft policies and procedures aligned to your operations",
      "Design recommendations approved by your leadership",
    ],
    questionYouAnswer:
      "What does an effective, right-sized compliance framework look like for your specific firm?",
  },
  {
    title: "Implement",
    icon: "Wrench",
    text: "Embed policies, processes and systems with your people.",
    detail:
      "We stay through the build. Our consultants work with your staff to roll out policies, set monitoring thresholds, configure screening tools and train your teams, so the controls are running when we hand over.",
    deliverables: [
      "Implemented policies and procedures",
      "Configured transaction monitoring or screening systems",
      "Training sessions delivered to your teams",
      "Implementation progress reports for leadership",
    ],
    questionYouAnswer:
      "What resources do you need to successfully implement the agreed compliance framework?",
  },
  {
    title: "Assure",
    icon: "CheckmarkBadge",
    text: "Test, validate and report so you stay inspection-ready.",
    detail:
      "Finally, we test what was implemented. An independent review records any remaining weaknesses and the evidence behind each finding, and we brief your team on what supervisors usually ask during an inspection.",
    deliverables: [
      "Independent validation report with evidence-backed findings",
      "Inspection readiness assessment",
      "Management action plans for any remaining gaps",
      "Ongoing assurance recommendations",
    ],
    questionYouAnswer:
      "How can you demonstrate to a regulator that your compliance framework works in practice?",
  },
];

export type FAQItem = {
  q: string;
  a: string;
};

export const faqs: FAQItem[] = [
  {
    q: "What does Méntämark do?",
    a: "We are a regulatory compliance and risk advisory firm in the UAE. We help Financial Institutions and Designated Non-Financial Businesses and Professions stay compliant, inspection-ready and protected from regulatory risk, on the mainland, in commercial free zones, DIFC and ADGM. Our senior team includes a former Central Bank examiner.",
  },
  {
    q: "Which regulators do you support?",
    a: "We work with the rules of the main UAE authorities, including CBUAE, FIU, EOCN, CMA, DFSA, FSRA, VARA, the Ministry of Economy and the Ministry of Justice. We also cover obligations that apply to every regulated firm, such as targeted financial sanctions, CPF and FATF standards.",
  },
  {
    q: "What is an outsourced compliance function?",
    a: "You hand your day-to-day compliance work to our team while you run the business. We handle onboarding reviews, customer screening, alert investigations, suspicious transaction reporting via goAML, Board and MLRO reporting, regulatory correspondence and inspection preparation. A senior practitioner oversees the work.",
  },
  {
    q: "How does the engagement work?",
    a: "There are five stages, each led by a senior consultant. We learn your business and obligations, assess your current controls, design changes sized to your risk, implement them with your team, and then test them independently before your next inspection.",
  },
  {
    q: "Who can engage Méntämark?",
    a: "Any entity regulated or likely to be regulated in the UAE. This includes banks, exchange houses, fintechs and payment providers; securities and capital market firms; virtual asset service providers in Dubai; insurance companies; real estate brokers and agents; dealers in precious metals; auditors and accountants; corporate service providers; and lawyers and notaries.",
  },
  {
    q: "Do you work with entities in DIFC and ADGM?",
    a: "Yes. We support firms in the Dubai International Financial Centre and Abu Dhabi Global Market, working with the DFSA and FSRA rulebooks alongside mainland UAE regulations. If you operate in more than one jurisdiction, we can cover free zone and onshore requirements together.",
  },
  {
    q: "How long does a typical engagement take?",
    a: "It depends on your starting point and scope. As a guide, allow two to four weeks for a gap assessment and three to six months for a full remediation programme, depending on the number of findings. Ask us about training dates. We confirm timelines when we scope the work, in the Understand stage.",
  },
  {
    q: "What formats do you offer for compliance training?",
    a: "We deliver classroom, virtual and blended sessions, depending on where your team is and when they can attend. Content differs by audience, from the Board and senior management to front-line staff and new joiners, and uses typologies from your sector and recent UAE legislative changes.",
  },
];

export type Differentiator = {
  title: string;
  text: string;
  /** Plain-language elaboration */
  detail: string;
};

export const differentiators: Differentiator[] = [
  {
    title: "The regulator's perspective",
    text: "Advisory led by a former Central Bank examiner.",
    detail:
      "Our founder is a former Central Bank examiner. We know what supervisors check and where firms often fall short.",
  },
  {
    title: "Practitioner-led execution",
    text: "Senior practitioners do the work themselves.",
    detail: "Your engagement is led by the senior consultant you meet.",
  },
  {
    title: "UAE and GCC experience",
    text: "Across mainland, free zones, DIFC and ADGM.",
    detail:
      "We work across UAE mainland, commercial free zones including SPC, DIFC and ADGM, and allow for the differences between their supervisors.",
  },
  {
    title: "Practical, right-sized solutions",
    text: "Proportionate to your size, risk and business model.",
    detail:
      "A fintech or exchange house shouldn't inherit a bank's framework. We size each recommendation to your firm's actual complexity and risk.",
  },
  {
    title: "Inspection-ready deliverables",
    text: "Documentation built to withstand supervisory review.",
    detail:
      "Policies, reports and remediation plans are written to be read by a supervisor during an inspection.",
  },
  {
    title: "Independence, Confidentiality & Conflict Management",
    text: "Objective testing with strict confidentiality.",
    detail: "We report what we find, and we keep every engagement confidential.",
  },
];

export type Leader = {
  name: string;
  credentials: string;
  bio: string;
  /** Short title for the team grid. Derived, not verbatim from the profile PDF — pending client confirmation. */
  role: string;
  /** One line, max 25 words, drawn from the bio. */
  expertise: string;
  /** Two short credential lines for the badge back, from the profile. */
  tags: string[];
};

export const leadership: Leader[] = [
  {
    name: "Biju K. C.",
    tags: ["Former CBUAE examiner", "CAMS"],
    role: "Founder & Lead Advisor",
    expertise:
      "Governance, enterprise risk, AML/CFT, sanctions, licensing, remediation and examination readiness across GCC banks, fintechs and exchange houses.",
    credentials: "MBA, CRCMP, CAMS, CGSS, CCE",
    bio: "Biju is a former Central Bank Examiner with more than 18 years in regulatory supervision and financial services leadership. He helps regulated institutions turn regulatory requirements into practical business solutions. His work covers governance, enterprise risk management, compliance, AML/CFT, sanctions, financial crime risk, licensing, regulatory remediation, examination readiness and internal controls. With GCC experience across banks, fintechs, payment institutions and exchange houses, he advises Boards and Senior Management on compliance strategy and regulatory engagement, and is recognised for turning around challenged compliance environments.",
  },
  {
    name: "Jayaram K. R.",
    tags: ["CAMS", "ICA Dip GRC"],
    role: "GRC, Data Science & Compliance Technology",
    expertise:
      "Business process re-engineering, regulatory turnarounds, AML/CFT and data analytics across UAE and Indian financial sectors.",
    credentials: "MBA, PG Diploma in Data Science (IIIT-B), ICA Diploma in GRC, CAMS, Web3",
    bio: "Jayaram has two decades of experience in banking and finance across the UAE and India, in both established and start-up businesses. His strengths are business process re-engineering, strategic planning, regulatory turnarounds, regulatory compliance and AML/CFT, supported by business analytics and data-driven decisions. He has a record of growing revenue, streamlining operations and supporting expansion, and wants to use analytics to help underbanked communities.",
  },
  {
    name: "Chaudhry Zayed",
    tags: ["FCCA", "CIA"],
    role: "Audit & Assurance Lead",
    expertise:
      "Financial audits, contract and project assurance, governance, risk and compliance, and data-driven internal controls.",
    credentials: "FCCA (Fellow, ACCA), CIA",
    bio: "A Chartered Accountant and Certified Internal Auditor with over 15 years of experience across financial services, real estate, retail, manufacturing, higher education and government in the GCC. He specialises in financial audits, contract review and assurance, project assurance, and governance, risk and compliance. He combines internal controls with data analytics to advise boards and leadership on governance, financial integrity and efficient operations.",
  },
  {
    name: "Viju C. A.",
    tags: ["CRCMP", "CBUAE and MoE frameworks"],
    role: "AML/CFT Compliance Lead",
    expertise:
      "AML/CFT frameworks for FIs and DNFBPs: CDD/EDD, transaction monitoring, sanctions screening and proliferation financing risk.",
    credentials: "CRCMP",
    bio: "A Certified Risk and Compliance Management Professional with over 18 years in financial services, exchange house operations, strategic management and regulatory compliance. Viju specialises in strengthening AML/CFT frameworks across FIs and DNFBPs, including risk-based compliance, CDD/EDD, KYC, transaction monitoring, sanctions screening, suspicious transaction reporting and proliferation financing risk. Well-versed in UAE Central Bank and Ministry of Economy requirements, Viju has developed policies, risk assessments and internal controls, managed regulatory audits, and brings practical knowledge of cross-border payments, correspondent banking and FX.",
  },
];

export type Associate = { name: string; title: string; bio: string };

export const associates: Associate[] = [
  {
    name: "Aslesha A.",
    title: "Senior Associate",
    bio: "Uses AML compliance, data analytics and technology in advisory, risk management and Compliance-as-a-Service work for FIs and DNFBPs.",
  },
  {
    name: "Reeja Abraham",
    title: "Senior Associate",
    bio: "AML/CFT/CPF consulting specialist (BBA, Master of Journalism & Communication) who turns regulatory detail into clear steps clients can act on.",
  },
  {
    name: "Anju Francis",
    title: "Associate",
    bio: "Commerce graduate focused on AML compliance, customer due diligence, regulatory reporting and record-keeping across UAE FI and DNFBP engagements.",
  },
];

/** Organization JSON-LD for search engines */
export const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${company.url}/#organization`,
      name: company.name,
      url: company.url,
      email: company.email,
      telephone: company.phones.map((p) => p.href),
      description:
        "UAE regulatory compliance advisory, AML/CFT/CPF frameworks, outsourced compliance, risk assessment, mandatory training, internal audit, AUP audits and regulatory validations for financial institutions and DNFBPs.",
      address: {
        "@type": "PostalAddress",
        streetAddress: "SPC",
        addressLocality: "Sharjah",
        addressCountry: "AE",
      },
      areaServed: [
        { "@type": "Country", name: "United Arab Emirates" },
        { "@type": "AdministrativeArea", name: "DIFC" },
        { "@type": "AdministrativeArea", name: "ADGM" },
      ],
      knowsAbout: [
        "AML/CFT/CPF compliance",
        "CBUAE regulations",
        "CMA (Capital Market Authority)",
        "DFSA rules",
        "FSRA framework",
        "VARA (Dubai Virtual Assets Regulatory Authority)",
        "UAE FIU goAML reporting",
        "EOCN sanctions obligations",
        "FATF standards",
        "DNFBP supervision",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "UAE Regulatory Compliance & Audit Services",
        itemListElement: services.map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.title },
        })),
      },
    },
  ],
};

export type Testimonial = {
  quote: string;
  name: string;
  /** Organisation and title of the person quoted. */
  org: string;
  /**
   * Must be true for the quote to appear on the site. Quotes are never drafted
   * on the client's behalf: set true only once the named person has approved it.
   */
  approved: boolean;
};

/**
 * Empty until the client supplies real, approved quotes.
 * The Testimonials section renders nothing while this list has no approved entry.
 */
export const testimonials: Testimonial[] = [];

export type BriefingTopic =
  "AML/CFT" | "CBUAE & CMA" | "DFSA & FSRA" | "Inspection Readiness" | "Sanctions & CPF";

export type Briefing = {
  slug: string;
  title: string;
  /** Search-result title, kept to 60 characters or fewer. */
  seoTitle: string;
  /** Primary topic, shown on the card pill. */
  category: BriefingTopic;
  /** Every filter tab the briefing appears under (includes `category`). */
  topics: BriefingTopic[];
  /** Supervisors the briefing covers. */
  regulator: string;
  reading_minutes: number;
  summary: string;
  /** Module outline shown in the briefing reader. */
  points: string[];
};

/**
 * Practice notes offered directly by the senior team. Titles and summaries
 * describe services the firm provides; each full briefing is prepared for a
 * client's specific supervisor and is available on request.
 */
export const briefings: Briefing[] = [
  {
    title: "Preparing for CBUAE & DFSA thematic AML inspections",
    slug: "cbuae-dfsa-thematic-aml-inspections",
    seoTitle: "CBUAE & DFSA Thematic AML Inspection Preparation | Méntämark",
    category: "Inspection Readiness",
    topics: ["Inspection Readiness", "CBUAE & CMA", "DFSA & FSRA"],
    regulator: "CBUAE · DFSA",
    reading_minutes: 9,
    summary:
      "How examination teams work, the documents and evidence they request first, and how to run an internal readiness review before the notice arrives.",
    points: [
      "What thematic reviews target and the request lists examiners start with",
      "Evidence packs: policies, risk assessments, monitoring and training records",
      "A pre-inspection internal readiness review you can run in two weeks",
    ],
  },
  {
    title: "Enterprise-wide ML/TF and proliferation financing risk assessments",
    slug: "enterprise-wide-ml-tf-pf-risk-assessments",
    seoTitle: "Enterprise-Wide ML/TF & PF Risk Assessments | Méntämark",
    category: "AML/CFT",
    topics: ["AML/CFT", "CBUAE & CMA"],
    regulator: "CBUAE · FATF",
    reading_minutes: 12,
    summary:
      "A practical methodology for inherent risk, control effectiveness and residual risk, aligned with UAE regulatory expectations and FATF standards.",
    points: [
      "Inherent risk: customers, products, channels, geography",
      "Control effectiveness scoring and documented residual risk",
      "Keeping the assessment current: triggers, refresh cycles and board sign-off",
    ],
  },
  {
    slug: "goaml-str-sar-pstr-governance",
    seoTitle: "goAML STR/SAR/PSTR Quality and Governance | Méntämark",
    title: "goAML STR/SAR/PSTR quality and governance",
    category: "AML/CFT",
    topics: ["AML/CFT"],
    regulator: "UAE FIU",
    reading_minutes: 8,
    summary:
      "What makes a reportable suspicious transaction, how to structure STR/SAR decision-making, and the governance records supervisors ask to see.",
    points: [
      "From alert to decision: investigation and escalation workflows",
      "Narrative quality: what the FIU expects in a well-formed report",
      "Governance records: MLRO minutes, decision logs and filing evidence",
    ],
  },
  {
    title: "Targeted financial sanctions and EOCN screening obligations",
    slug: "targeted-financial-sanctions-eocn-screening",
    seoTitle: "Targeted Financial Sanctions & EOCN Screening | Méntämark",
    category: "Sanctions & CPF",
    topics: ["Sanctions & CPF"],
    regulator: "EOCN",
    reading_minutes: 10,
    summary:
      "TFS and proliferation financing duties for FIs and DNFBPs: list updates, screening coverage, escalation and the evidence EOCN expects on request.",
    points: [
      "Local list updates within the required hours and screening coverage",
      "False-positive handling, escalation and freeze/without-delay reporting",
      "The evidence pack EOCN asks for during a TFS inspection",
    ],
  },
];

export type EngagementCategory =
  "Board & MLRO training" | "Regulatory workshops" | "Advisory briefings";

export type DeliveryMode = "Classroom" | "Virtual" | "Blended";

export type AudienceRole =
  "Board & Senior Management" | "MLRO & Compliance Teams" | "Front-Line & Operations" | "DNFBPs";

export type EngagementShowcase = {
  title: string;
  category: EngagementCategory;
  caption: string;
  /** Who the engagement is built for. */
  audience: AudienceRole[];
  /** Usual delivery mode; every programme can run classroom, virtual or blended. */
  mode: DeliveryMode;
  /** Key workshop modules shown in the programme outline. */
  modules: string[];
};

/**
 * Engagement formats the firm delivers, shown while the image gallery is
 * awaiting client-approved photography. Descriptions reflect real service
 * lines from the Company Profile; no stock imagery is implied.
 */
export const engagementShowcase: EngagementShowcase[] = [
  {
    title: "Board & senior management AML/CFT sessions",
    category: "Board & MLRO training",
    caption:
      "Tiered training for boards and senior management: accountability, sanctions exposure and recent UAE legislative changes.",

    audience: ["Board & Senior Management"],
    mode: "Classroom",
    modules: [
      "AML/CFT accountability and board reporting",
      "Sanctions exposure and latest UAE legislative changes",
      "Supervisory expectations for senior management",
    ],
  },
  {
    title: "MLRO & compliance team workshops",
    category: "Board & MLRO training",
    caption:
      "Working sessions for MLROs and compliance teams on goAML reporting quality, escalation paths and record-keeping.",

    audience: ["MLRO & Compliance Teams"],
    mode: "Blended",
    modules: [
      "goAML reporting quality: narratives and decision logs",
      "Escalation paths and record-keeping",
      "Case-based STR/SAR decision exercises",
    ],
  },
  {
    title: "Front-line & operations typology training",
    category: "Board & MLRO training",
    caption:
      "Sector-specific typologies and case studies so front-line staff know what suspicious activity looks like in their business.",

    audience: ["Front-Line & Operations", "DNFBPs"],
    mode: "Blended",
    modules: [
      "Sector typologies and red flags in your business",
      "Customer due diligence and escalation basics",
      "Practical case studies and sector-specific typologies",
    ],
  },
  {
    title: "Inspection readiness workshops",
    category: "Regulatory workshops",
    caption:
      "A structured walk-through of what CBUAE and DFSA examiners request, with a self-assessment against supervisory expectations.",

    audience: ["MLRO & Compliance Teams"],
    mode: "Classroom",
    modules: [
      "What CBUAE and DFSA examiners request first",
      "Self-assessment against supervisory expectations",
      "Building and indexing your inspection evidence pack",
    ],
  },
  {
    title: "Risk assessment methodology clinics",
    category: "Regulatory workshops",
    caption:
      "Hands-on clinics building the enterprise-wide ML/TF and proliferation financing risk assessment with your own team.",

    audience: ["MLRO & Compliance Teams", "DNFBPs"],
    mode: "Classroom",
    modules: [
      "Scoping inherent risk: customers, products, channels",
      "Control effectiveness and residual risk scoring",
      "Documenting the assessment for supervisors",
    ],
  },
  {
    title: "Remediation programme planning sessions",
    category: "Regulatory workshops",
    caption:
      "Turning inspection findings into a milestone-based remediation plan with evidence-backed closure for each finding.",

    audience: ["MLRO & Compliance Teams", "Front-Line & Operations"],
    mode: "Blended",
    modules: [
      "Turning findings into a milestone-based action plan",
      "Ownership, deadlines and evidence for each finding",
      "Closure reporting to send your supervisor",
    ],
  },
  {
    title: "Executive briefings for boards & audit committees",
    category: "Advisory briefings",
    caption:
      "Briefings for boards and audit committees on the firm's risk posture, regulatory developments and assurance coverage.",

    audience: ["Board & Senior Management"],
    mode: "Virtual",
    modules: [
      "Current risk posture and regulatory developments",
      "Assurance coverage: audit, AUP and validation results",
      "Decisions and oversight the regulator expects to see",
    ],
  },
  {
    title: "Licensing & regulatory engagement advisory",
    category: "Advisory briefings",
    caption:
      "Practical guidance on licensing support and managing correspondence with CBUAE, CMA, DFSA, FSRA and VARA.",

    audience: ["Board & Senior Management", "MLRO & Compliance Teams", "DNFBPs"],
    mode: "Virtual",
    modules: [
      "Licensing support across CBUAE, CMA, DFSA, FSRA and VARA",
      "Managing regulator correspondence and inspections",
      "Escalation strategy for challenged compliance environments",
    ],
  },
];
