export type EntitySector = "Banks" | "Exchange houses" | "Fintechs" | "DNFBPs" | "VASPs";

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
      "AML/CFT/CPF policies, governance charters and senior regulatory guidance built around UAE federal decrees and supervisory rulebooks.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Board-ready AML/CFT/CPF policy & procedures manual",
      "CDD, EDD & beneficial ownership (UBO) onboarding standards",
      "Sanctions & proliferation financing (PF) escalation protocols",
      "Ongoing MLRO & senior management regulatory advisory",
    ],
    duration: "3 to 6 weeks, confirmed at scoping",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA · MOE",
    approachDetails:
      "We start by mapping your licence permissions, product flows and customer risk against what UAE supervisors currently expect. We then write operating manuals and governance routines your compliance and front-line teams can use straight away.",
    iconKey: "Shield",
  },
  {
    id: "service-02",
    shortLabel: "Outsourcing",
    railLabel: "Outsourced Compliance",
    title: "Outsourced Compliance",
    categoryTag: "Managed MLRO & Operations",
    summary:
      "Senior compliance staff for day-to-day alert handling, goAML reporting, regulator contact and Board reporting.",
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
      "Our senior practitioners work alongside your leadership and operations teams, so you get continuity without building an in-house department from scratch. We document each decision, escalation and filing to examiner standard.",
    iconKey: "Briefcase",
  },
  {
    id: "service-03",
    shortLabel: "Risk",
    railLabel: "Risk Advisory",
    title: "Risk Assessment & Advisory",
    categoryTag: "EWRA, PF & Sanctions",
    summary:
      "Enterprise-Wide Risk Assessments (EWRA) and methodologies for proliferation financing and sanctions risk, set to your business model.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Enterprise-Wide Risk Assessment (EWRA) methodology & report",
      "Customer, product, channel & geographic risk scoring matrix",
      "Proliferation financing (PF) & targeted financial sanctions review",
      "Residual risk heatmaps & board-approved mitigation roadmap",
    ],
    duration: "3 to 5 weeks, confirmed at scoping",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA · MOE",
    approachDetails:
      "We use your transaction and customer data alongside control testing to build an EWRA you can defend to your supervisor. Each residual risk rating links to a specific control improvement.",
    iconKey: "ScaleBalance",
  },
  {
    id: "service-04",
    shortLabel: "Training",
    railLabel: "Mandatory Training",
    title: "Mandatory Training",
    categoryTag: "Board, MLRO & Staff",
    summary:
      "AML/CFT/CPF training for Boards, MLROs and front-line staff, set to each role and to UAE rules, with records for audit.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Board & senior management governance briefings",
      "Front-line, operations & MLRO specialist workshops",
      "UAE typologies, red-flag case studies & goAML scenarios",
      "Attendance logs, competency assessments & completion certificates",
    ],
    duration: "1 to 2 weeks, confirmed at scoping",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA · MOE",
    approachDetails:
      "We base each session on your sector's typologies and recent UAE supervisory findings, so staff understand their obligations and know how to escalate a red flag.",
    iconKey: "Blackboard",
  },
  {
    id: "service-05",
    shortLabel: "Internal Audit",
    railLabel: "Internal Audit",
    title: "Internal Audit",
    categoryTag: "Third Line of Defence",
    summary:
      "Independent, risk-based internal audit of your AML/CFT, governance and financial crime controls.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs"],
    deliverables: [
      "Annual risk-based AML/CFT internal audit plan",
      "Control design & operating effectiveness sample testing",
      "Audit Committee report with rated findings & root-cause analysis",
      "Management action-plan tracking & closure verification",
    ],
    duration: "4 to 6 weeks, confirmed at scoping",
    supervisors: "CBUAE · DFSA · FSRA · CMA · MOE",
    approachDetails:
      "A former Central Bank examiner and certified audit practitioners lead these reviews. We test whether your policies are well designed and whether they work in practice across onboarding, screening, monitoring and governance.",
    iconKey: "Eye",
  },
  {
    id: "service-06",
    shortLabel: "AUP Audits",
    railLabel: "AML AUP Audits",
    title: "AML AUP & Independent Audits",
    categoryTag: "Independent Assurance",
    summary:
      "Independent Agreed-Upon Procedures (AUP) engagements that report factual test results against statutory AML/CFT requirements.",
    sectors: ["Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Scoped Agreed-Upon Procedures (AUP) testing programme",
      "Transaction, KYC/EDD & sanctions screening sample verification",
      "Factual findings report aligned to supervisory templates",
      "Executive remediation briefing for MLRO & Board",
    ],
    duration: "2 to 4 weeks, confirmed at scoping",
    supervisors: "CBUAE · VARA · MOE · DFSA · FSRA",
    approachDetails:
      "We run AUP testing against agreed regulatory criteria and back each result with evidence, so your Board and supervisor get an objective view of how your controls perform.",
    iconKey: "DocumentCheckmark",
  },
  {
    id: "service-07",
    shortLabel: "Remediation",
    railLabel: "Remediation",
    title: "Gap Assessments & Remediation",
    categoryTag: "Inspection Recovery",
    summary:
      "Gap assessments and remediation work that answer inspection findings and statutory requirements.",
    sectors: ["Banks", "Exchange houses", "Fintechs", "DNFBPs", "VASPs"],
    deliverables: [
      "Detailed gap matrix mapped to UAE regulatory requirements",
      "Prioritised remediation action plan with owners & milestones",
      "Policy, file & screening backlog remediation support",
      "Pre-inspection mock interviews & evidence pack assembly",
    ],
    duration: "3 to 8 weeks, confirmed at scoping",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA · MOE",
    approachDetails:
      "If you are preparing for an examination or closing findings on a tight deadline, we set out clear workstreams, fix root causes and assemble the closure evidence your regulator will ask for.",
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
    duration: "3 to 5 weeks, confirmed at scoping",
    supervisors: "CBUAE · DFSA · FSRA · VARA · CMA",
    approachDetails:
      "We test your financial crime systems from end to end: data completeness, rule logic, alert generation and how quickly list updates take effect. You find out whether your controls behave as intended before a regulator does.",
    iconKey: "CheckmarkBadge",
  },
];
