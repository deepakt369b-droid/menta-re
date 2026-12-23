import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { CheckCircle } from "@/components/icons/nvidia";
import { SubmissionError } from "@/components/contact/SubmissionError";
import { TurnstileWidget } from "@/components/contact/TurnstileWidget";
import { services } from "@/lib/content";
import { RECEIVED_MESSAGE, submitEnquiry } from "@/lib/enquirySubmit";
import { ENTITY_TYPES, JURISDICTIONS, inquirySchema, type InquiryInput } from "@/lib/validation";
import { cn } from "@/lib/utils";

const GENERAL = "General Advisory / Multi-Discipline";

const ENTITY_DESCRIPTIONS: Record<(typeof ENTITY_TYPES)[number], string> = {
  "Financial Institution": "Banks, exchange houses, finance companies, insurers, payment providers",
  DNFBP: "Real estate, precious metals & stones, auditors, accountants, CSPs, lawyers",
  "VASP / Fintech": "Virtual asset service providers and regulated financial technology firms",
  Other: "Other regulated or pre-licensing entity",
};

export type QuestionnaireStep = 1 | 2 | 3 | 4;

type Draft = {
  step: QuestionnaireStep;
  entity_type: (typeof ENTITY_TYPES)[number];
  jurisdiction: (typeof JURISDICTIONS)[number];
  service: string;
  full_name: string;
  email: string;
  company_name: string;
  phone: string;
  message: string;
  website: string;
  turnstile_token: string;
};

type Errors = Partial<Record<string, string>>;

const CONTROL =
  "w-full min-h-[44px] rounded border border-border bg-white px-3.5 py-2.5 font-jakarta text-base text-brand transition-[border-color,box-shadow] duration-150 focus:outline-none focus-visible:border-brand-deep focus-visible:ring-2 focus-visible:ring-signal aria-[invalid=true]:border-[#B42318] disabled:opacity-60 motion-reduce:transition-none sm:text-sm";

function resolveInitialService(serviceSlugOrTitle?: string): string {
  if (!serviceSlugOrTitle) return "";
  const bySlug = services.find((s) => s.slug === serviceSlugOrTitle);
  if (bySlug) return bySlug.title;
  const byTitle = services.find((s) => s.title === serviceSlugOrTitle);
  if (byTitle) return byTitle.title;
  return serviceSlugOrTitle;
}

function GoldProgress({ step }: { step: QuestionnaireStep }) {
  const ratio = step === 4 ? 1 : step / 3;
  const label = step === 4 ? "Confirmed" : `Step ${step} of 3`;

  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between font-jakarta text-xs font-semibold text-brand-deep">
        <span>{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {step === 4 ? "Complete" : `${Math.round(ratio * 100)}%`}
        </span>
      </div>
      <div className="h-[2px] w-full overflow-hidden rounded-full bg-border">
        <div
          className="h-full w-full origin-left bg-signal transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}

function Field({
  name,
  label,
  error,
  wide,
  children,
}: {
  name: string;
  label: string;
  error?: string | undefined;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <label
        htmlFor={name}
        className="mb-1.5 block font-jakarta text-[13px] font-semibold text-brand-deep"
      >
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-1.5 font-jakarta text-xs text-[#B42318]">
          {error}
        </p>
      )}
    </div>
  );
}

function EntityStep({
  value,
  onChange,
  onNext,
  headingRef,
}: {
  value: (typeof ENTITY_TYPES)[number];
  onChange: (next: (typeof ENTITY_TYPES)[number]) => void;
  onNext: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = ENTITY_TYPES.indexOf(value);
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      onChange(ENTITY_TYPES[(idx + 1) % ENTITY_TYPES.length]!);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      onChange(ENTITY_TYPES[(idx - 1 + ENTITY_TYPES.length) % ENTITY_TYPES.length]!);
    }
  };

  return (
    <div>
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="font-jakarta text-balance text-2xl font-bold text-brand outline-none lg:text-[26px]"
      >
        What type of regulated entity are you?
      </h3>
      <p className="mt-2 font-jakarta text-pretty text-sm text-muted-foreground">
        Select your primary classification so we align our scope to the right supervisory framework.
      </p>

      <div
        role="radiogroup"
        aria-label="Entity type"
        onKeyDown={handleKeyDown}
        className="mt-5 grid gap-3 sm:grid-cols-2"
      >
        {ENTITY_TYPES.map((type) => {
          const selected = value === type;
          return (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(type)}
              className={cn(
                "flex min-h-[56px] flex-col items-start justify-center rounded border p-4 text-left transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal",
                selected
                  ? "border-brand bg-brand text-white"
                  : "border-border bg-white text-brand hover:border-brand-deep",
              )}
            >
              <span className="flex w-full items-center justify-between gap-2 font-jakarta text-sm font-semibold">
                <span>{type}</span>
                <span
                  aria-hidden
                  className={cn(
                    "size-3.5 rounded-full border",
                    selected ? "border-signal bg-signal" : "border-muted-foreground",
                  )}
                />
              </span>
              <span
                className={cn(
                  "mt-1 font-jakarta text-xs leading-relaxed",
                  selected ? "text-ink-muted" : "text-muted-foreground",
                )}
              >
                {ENTITY_DESCRIPTIONS[type]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[48px] items-center rounded-[3px] bg-signal px-7 text-foreground transition-colors hover:bg-signal-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep"
        >
          <span className="inline-flex items-center gap-2 font-jakarta text-sm font-semibold">
            Continue
          </span>
        </button>
      </div>
    </div>
  );
}

function ScopeStep({
  jurisdiction,
  service,
  onJurisdiction,
  onService,
  onBack,
  onNext,
  headingRef,
}: {
  jurisdiction: (typeof JURISDICTIONS)[number];
  service: string;
  onJurisdiction: (j: (typeof JURISDICTIONS)[number]) => void;
  onService: (s: string) => void;
  onBack: () => void;
  onNext: () => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <div>
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="font-jakarta text-balance text-2xl font-bold text-brand outline-none lg:text-[26px]"
      >
        Which jurisdiction and discipline apply?
      </h3>
      <p className="mt-2 font-jakarta text-pretty text-sm text-muted-foreground">
        Choose where you are licensed and the advisory scope you are evaluating.
      </p>

      <div className="mt-5">
        <p className="mb-2 font-jakarta text-[13px] font-semibold text-brand-deep">Jurisdiction</p>
        <div role="radiogroup" aria-label="Jurisdiction" className="flex flex-wrap gap-2">
          {JURISDICTIONS.map((j) => {
            const selected = jurisdiction === j;
            return (
              <button
                key={j}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onJurisdiction(j)}
                className={cn(
                  "min-h-[44px] rounded border px-3.5 font-jakarta text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal",
                  selected
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-white text-brand-deep hover:border-brand-deep",
                )}
              >
                {j}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="service-discipline"
          className="mb-1.5 block font-jakarta text-[13px] font-semibold text-brand-deep"
        >
          Service Discipline
        </label>
        <select
          id="service-discipline"
          value={service}
          onChange={(e) => onService(e.target.value)}
          className={CONTROL}
        >
          <option value="">Select a discipline</option>
          {services.map((s) => (
            <option key={s.slug} value={s.title}>
              {s.title}
            </option>
          ))}
          <option value={GENERAL}>{GENERAL}</option>
        </select>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] rounded-[4px] border border-border bg-white px-5 font-jakarta text-sm font-semibold text-brand transition-colors hover:border-brand-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[48px] items-center rounded-[3px] bg-signal px-7 text-foreground transition-colors hover:bg-signal-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep"
        >
          <span className="inline-flex items-center gap-2 font-jakarta text-sm font-semibold">
            Continue
          </span>
        </button>
      </div>
    </div>
  );
}

function ConfirmationStep({
  draft,
  variant,
  onClose,
  headingRef,
}: {
  draft: Draft;
  variant: "page" | "modal";
  onClose?: (() => void) | undefined;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <div role="status" className="py-4">
      <CheckCircle size={34} className="text-signal" aria-hidden />
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="font-jakarta mt-4 text-3xl font-bold text-brand outline-none"
      >
        Enquiry received
      </h3>
      <p className="mt-3 max-w-xl font-jakarta text-pretty text-base leading-relaxed text-muted-foreground">
        {RECEIVED_MESSAGE}
      </p>

      <dl className="mt-6 grid gap-3 rounded border border-border bg-secondary p-4 font-jakarta text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs font-semibold text-muted-foreground">Entity type</dt>
          <dd className="mt-0.5 font-medium text-brand">{draft.entity_type}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-muted-foreground">Jurisdiction</dt>
          <dd className="mt-0.5 font-medium text-brand">{draft.jurisdiction}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-muted-foreground">Discipline</dt>
          <dd className="mt-0.5 font-medium text-brand">{draft.service || GENERAL}</dd>
        </div>
      </dl>

      {variant === "modal" && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[44px] rounded-[4px] bg-brand px-6 py-2.5 font-jakarta text-sm font-semibold text-white transition-colors hover:bg-brand-deep"
        >
          Return to services
        </button>
      )}
    </div>
  );
}

export function EnquiryQuestionnaire({
  serviceSlug,
  variant = "page",
  onClose,
}: {
  serviceSlug?: string | undefined;
  variant?: "page" | "modal";
  onClose?: () => void;
}) {
  const initialService = resolveInitialService(serviceSlug);
  const [draft, setDraft] = useState<Draft>({
    step: 1,
    entity_type: "Financial Institution",
    jurisdiction: "UAE Mainland",
    service: initialService,
    full_name: "",
    email: "",
    company_name: "",
    phone: "",
    message: "",
    website: "",
    turnstile_token: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<{ message: string; input: InquiryInput } | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const didNavigateRef = useRef(false);

  useEffect(() => {
    setDraft((prev) => ({
      ...prev,
      service: resolveInitialService(serviceSlug) || prev.service,
    }));
  }, [serviceSlug]);

  useEffect(() => {
    if (!didNavigateRef.current) return;
    headingRef.current?.focus();
  }, [draft.step]);

  const goTo = (next: QuestionnaireStep) => {
    didNavigateRef.current = true;
    setFailure(null);
    setDraft((prev) => ({ ...prev, step: next }));
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const input: InquiryInput = {
      source: variant === "modal" ? "scope-proposal" : "contact",
      full_name: draft.full_name,
      email: draft.email,
      company_name: draft.company_name,
      phone: draft.phone,
      entity_type: draft.entity_type,
      jurisdiction: draft.jurisdiction,
      service: draft.service,
      message: draft.message,
      website: draft.website,
      ...(draft.turnstile_token ? { turnstile_token: draft.turnstile_token } : {}),
    };

    const parsed = inquirySchema.safeParse(input);
    const issues = parsed.success ? [] : parsed.error.issues;
    const found: Errors = Object.fromEntries(issues.map((i) => [String(i.path[0]), i.message]));
    if (variant === "page" && !draft.company_name.trim()) {
      found["company_name"] = "Enter your organisation";
    }

    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }

    setFailure(null);
    setLoading(true);
    const result = await submitEnquiry(input);
    setLoading(false);

    if (result.ok) {
      goTo(4);
    } else {
      setFailure({ message: result.error, input });
    }
  }

  return (
    <div>
      <GoldProgress step={draft.step} />

      {draft.step === 1 && (
        <EntityStep
          value={draft.entity_type}
          onChange={(entity_type) => setDraft((p) => ({ ...p, entity_type }))}
          onNext={() => goTo(2)}
          headingRef={headingRef}
        />
      )}

      {draft.step === 2 && (
        <ScopeStep
          jurisdiction={draft.jurisdiction}
          service={draft.service}
          onJurisdiction={(jurisdiction) => setDraft((p) => ({ ...p, jurisdiction }))}
          onService={(service) => setDraft((p) => ({ ...p, service }))}
          onBack={() => goTo(1)}
          onNext={() => goTo(3)}
          headingRef={headingRef}
        />
      )}

      {draft.step === 3 && (
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
          <h3
            ref={headingRef}
            tabIndex={-1}
            className="font-jakarta text-balance text-2xl font-bold text-brand outline-none lg:text-[26px]"
          >
            Where should our senior advisors reach you?
          </h3>
          <p className="font-jakarta text-xs text-muted-foreground">
            Scope:{" "}
            {[draft.entity_type, draft.jurisdiction, draft.service].filter(Boolean).join(", ")}
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="full_name" label="Full Name *" error={errors["full_name"]}>
              <input
                id="full_name"
                name="full_name"
                required
                autoComplete="name"
                value={draft.full_name}
                onChange={(e) => setDraft((p) => ({ ...p, full_name: e.target.value }))}
                aria-invalid={errors["full_name"] ? true : undefined}
                aria-describedby={errors["full_name"] ? "full_name-error" : undefined}
                className={CONTROL}
                readOnly={loading}
              />
            </Field>
            <Field name="email" label="Work Email *" error={errors["email"]}>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={draft.email}
                onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                aria-invalid={errors["email"] ? true : undefined}
                aria-describedby={errors["email"] ? "email-error" : undefined}
                className={CONTROL}
                readOnly={loading}
              />
            </Field>
            <Field
              name="company_name"
              label={variant === "page" ? "Organisation *" : "Organisation (optional)"}
              error={errors["company_name"]}
            >
              <input
                id="company_name"
                name="company_name"
                required={variant === "page"}
                autoComplete="organization"
                value={draft.company_name}
                onChange={(e) => setDraft((p) => ({ ...p, company_name: e.target.value }))}
                aria-invalid={errors["company_name"] ? true : undefined}
                aria-describedby={errors["company_name"] ? "company_name-error" : undefined}
                className={CONTROL}
                readOnly={loading}
              />
            </Field>
            <Field name="phone" label="Phone (optional)" error={errors["phone"]}>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={draft.phone}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                aria-invalid={errors["phone"] ? true : undefined}
                aria-describedby={errors["phone"] ? "phone-error" : undefined}
                className={CONTROL}
                readOnly={loading}
              />
            </Field>
            <Field name="message" label="Scope or Enquiry Details *" error={errors["message"]} wide>
              <textarea
                id="message"
                name="message"
                required
                rows={4}
                value={draft.message}
                onChange={(e) => setDraft((p) => ({ ...p, message: e.target.value }))}
                aria-invalid={errors["message"] ? true : undefined}
                aria-describedby={errors["message"] ? "message-error" : undefined}
                placeholder="Share your supervisory authority, inspection deadline, or objectives..."
                className={CONTROL}
                readOnly={loading}
              />
            </Field>
          </div>

          <div aria-hidden="true" className="sr-only">
            <label htmlFor="website">Leave this field empty</label>
            <input
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={draft.website}
              onChange={(e) => setDraft((p) => ({ ...p, website: e.target.value }))}
            />
          </div>

          <TurnstileWidget
            onToken={(turnstile_token) => setDraft((p) => ({ ...p, turnstile_token }))}
          />

          {failure && <SubmissionError message={failure.message} input={failure.input} />}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => goTo(2)}
              disabled={loading}
              className="min-h-[44px] rounded-[4px] border border-border bg-white px-5 font-jakarta text-sm font-semibold text-brand transition-colors hover:border-brand-deep disabled:opacity-60"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="inline-flex min-h-[48px] items-center rounded-[3px] bg-signal px-7 text-foreground transition-[background-color,transform,opacity] duration-150 ease-out hover:bg-signal-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep active:scale-[0.96] disabled:opacity-60 motion-reduce:transition-none"
            >
              <span className="inline-flex items-center gap-2 font-jakarta text-sm font-semibold">
                {loading ? "Sending…" : "Send enquiry"}
              </span>
            </button>
          </div>
        </form>
      )}

      {draft.step === 4 && (
        <ConfirmationStep
          draft={draft}
          variant={variant}
          onClose={onClose}
          headingRef={headingRef}
        />
      )}
    </div>
  );
}
