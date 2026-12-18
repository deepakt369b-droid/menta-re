export type EntitySector =
  | "Banks"
  | "Exchange houses"
  | "Fintechs"
  | "DNFBPs"
  | "VASPs";

export type ServiceIconKey =
  | "Shield"
  | "Briefcase"
  | "ScaleBalance"
  | "Blackboard"
  | "Eye"
  | "DocumentCheckmark"
  | "Wrench"
  | "CheckmarkBadge";

export interface ServiceDossier {
  id: string;
  shortLabel: string;
  railLabel: string;
  title: string;
  categoryTag: string;
  summary: string;
  sectors: EntitySector[];
  deliverables: [string, string, string, string];
  duration: string;
  supervisors: string;
  approachDetails: string;
  iconKey: ServiceIconKey;
}

export const ENTITY_SECTORS: EntitySector[] = [
  "Banks",
  "Exchange houses",
  "Fintechs",
  "DNFBPs",
  "VASPs",
];

export const SERVICES_DOSSIERS: ServiceDossier[] = [
  {
    id: "service-01",
    shortLabel: "Advisory",
    railLabel: "Compliance Advisory",
    title: "AML/CFT/CPF Compliance Advisory",
    categoryTag: "Framework & Governance",
    summary:
      "Tailored AML/CFT/CPF policies, governance charters, and senior regulatory guidance built around UAE federal decrees and supervisory rulebooks.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Board-ready AML/CFT/CPF policy & procedures manual",
      "CDD, EDD & beneficial ownership (UBO) onboarding standards",
      "Sanctions & proliferation financing (PF) escalation protocols",
      "Ongoing MLRO & senior management regulatory advisory",
    ],
    duration: "3 – 6 weeks",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA · MOE",
    approachDetails:
      "We begin by mapping your licensing permissions, product flows, and customer risk exposure against current UAE supervisory expectations. Rather than generic templates, we author operational manuals and governance routines that your compliance and front-line teams can execute immediately.",
    iconKey: "Shield",
  },
  {
    id: "service-02",
    shortLabel: "Outsourcing",
    railLabel: "Outsourced Compliance",
    title: "Outsourced Compliance",
    categoryTag: "Managed MLRO & Operations",
    summary:
      "Dedicated senior compliance execution—from day-to-day alert disposition and goAML reporting to regulatory liaison and board reporting.",
    sectors: ["Fintechs", "Exchange houses", "DNFBPs", "VASPs"],
    deliverables: [
      "Managed day-to-day AML/CFT compliance operations",
      "SAR/STR/PSTR drafting & goAML filing quality assurance",
      "Monthly & quarterly Board Compliance Committee packs",
      "Supervisory correspondence & inspection readiness support",
    ],
    duration: "Ongoing retainer",
    supervisors: "CBUAE · DFSA · FSRA · VARA · MOE",
    approachDetails:
      "Our senior practitioners integrate directly with your leadership and operations teams, providing continuity without the overhead of building a full in-house department from scratch. Every decision, escalation, and filing is documented to examiner standards.",
    iconKey: "Briefcase",
  },
  {
    id: "service-03",
    shortLabel: "Risk",
    railLabel: "Risk Advisory",
    title: "Risk Assessment & Advisory",
    categoryTag: "EWRA, PF & Sanctions",
    summary:
      "Forensic Enterprise-Wide Risk Assessments (EWRA), proliferation financing, and sanctions risk methodologies calibrated to your business model.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Enterprise-Wide Risk Assessment (EWRA) methodology & report",
      "Customer, product, channel & geographic risk scoring matrix",
      "Proliferation financing (PF) & targeted financial sanctions review",
      "Residual risk heatmaps & board-approved mitigation roadmap",
    ],
    duration: "3 – 5 weeks",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA · MOE",
    approachDetails:
      "We combine quantitative transaction and customer data with qualitative control testing to produce an EWRA that withstands supervisory scrutiny. Residual risk ratings are tied directly to actionable control enhancements.",
    iconKey: "ScaleBalance",
  },
  {
    id: "service-04",
    shortLabel: "Training",
    railLabel: "Mandatory Training",
    title: "Mandatory Training",
    categoryTag: "Board, MLRO & Staff",
    summary:
      "Role-specific, UAE-contextualised AML/CFT/CPF training programmes for Boards, MLROs, and front-line staff with full audit-trail evidence.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Board & senior management governance briefings",
      "Front-line, operations & MLRO specialist workshops",
      "UAE typologies, red-flag case studies & goAML scenarios",
      "Attendance logs, competency assessments & completion certificates",
    ],
    duration: "1 – 2 weeks",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA · MOE",
    approachDetails:
      "Every training session is tailored to your sector's actual typologies and recent UAE supervisory thematic findings—ensuring staff understand both regulatory obligations and practical red-flag escalation.",
    iconKey: "Blackboard",
  },
  {
    id: "service-05",
    shortLabel: "Internal Audit",
    railLabel: "Internal Audit",
    title: "Internal Audit",
    categoryTag: "Third Line of Defence",
    summary:
      "Independent, risk-based internal audit assurance over your AML/CFT, governance, and financial crime control environment.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs"],
    deliverables: [
      "Annual risk-based AML/CFT internal audit plan",
      "Control design & operating effectiveness sample testing",
      "Audit Committee report with rated findings & root-cause analysis",
      "Management action-plan tracking & closure verification",
    ],
    duration: "4 – 6 weeks",
    supervisors: "CBUAE · DFSA · FSRA · CMA · MOE",
    approachDetails:
      "Led by former Central Bank examiners and certified audit practitioners, our third-line reviews test both policy design and real-world operating effectiveness across onboarding, screening, monitoring, and governance.",
    iconKey: "Eye",
  },
  {
    id: "service-06",
    shortLabel: "AUP Audits",
    railLabel: "AML AUP Audits",
    title: "AML AUP & Independent Audits",
    categoryTag: "Independent Assurance",
    summary:
      "Independent Agreed-Upon Procedures (AUP) engagements delivering factual, regulator-ready testing across statutory AML/CFT requirements.",
    sectors: ["Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Scoped Agreed-Upon Procedures (AUP) testing programme",
      "Transaction, KYC/EDD & sanctions screening sample verification",
      "Factual findings report aligned to supervisory templates",
      "Executive remediation briefing for MLRO & Board",
    ],
    duration: "2 – 4 weeks",
    supervisors: "CBUAE · VARA · MOE · DFSA · FSRA",
    approachDetails:
      "We execute structured, evidence-backed AUP testing against clearly defined regulatory criteria, giving your Board and supervisor an objective, defensible view of control performance.",
    iconKey: "DocumentCheckmark",
  },
  {
    id: "service-07",
    shortLabel: "Remediation",
    railLabel: "Remediation",
    title: "Gap Assessments & Remediation",
    categoryTag: "Inspection Recovery",
    summary:
      "Rapid diagnostic gap assessments and structured remediation execution against supervisory inspection findings and statutory mandates.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Forensic gap matrix mapped to UAE regulatory requirements",
      "Prioritised remediation action plan with owners & milestones",
      "Policy, file & screening backlog remediation support",
      "Pre-inspection mock interviews & evidence pack assembly",
    ],
    duration: "3 – 8 weeks",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA · MOE",
    approachDetails:
      "Whether preparing for a scheduled examination or closing post-inspection findings under tight deadlines, we structure clear workstreams, resolve root causes, and assemble regulator-ready closure evidence.",
    iconKey: "Wrench",
  },
  {
    id: "service-08",
    shortLabel: "Validations",
    railLabel: "Validations",
    title: "Regulatory Validations",
    categoryTag: "Systems & Model Testing",
    summary:
      "Independent technical and functional validation of transaction monitoring, sanctions screening, and risk-scoring systems.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "VASPs"],
    deliverables: [
      "Transaction monitoring (TM) scenario & threshold calibration review",
      "Sanctions & PEP screening fuzzy-matching effectiveness testing",
      "Customer risk-rating model logic & data-lineage validation",
      "Independent validation report with tuning recommendations",
    ],
    duration: "3 – 5 weeks",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA",
    approachDetails:
      "We test your financial crime systems end-to-end—verifying data completeness, rule logic, alert generation, and list-update latency so your technology controls perform as intended under regulatory review.",
    iconKey: "CheckmarkBadge",
  },
];
