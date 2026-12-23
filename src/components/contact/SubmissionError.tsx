import { company } from "@/lib/content";
import { enquiryMailto } from "@/lib/enquirySubmit";
import type { InquiryInput } from "@/lib/validation";

type SubmissionErrorProps = {
  message: string;
  input: InquiryInput;
};

const LINK =
  "inline-flex min-h-[44px] items-center rounded-[4px] font-semibold text-brand underline decoration-signal decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-deep";

export function SubmissionError({ message, input }: SubmissionErrorProps) {
  return (
    <div
      role="alert"
      className="rounded border border-[#B42318]/30 bg-[#FEF3F2] px-4 py-3 font-jakarta text-sm"
    >
      <p className="leading-relaxed text-[#912018]">{message}</p>
      <div className="mt-1 flex flex-wrap gap-x-6">
        <a className={LINK} href={enquiryMailto(input)}>
          Email this enquiry to {company.email}
        </a>
        <a className={LINK} href={`tel:${company.phoneHref}`}>
          Call {company.phone}
        </a>
      </div>
    </div>
  );
}
