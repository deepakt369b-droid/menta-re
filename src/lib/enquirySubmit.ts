import { company } from "@/lib/content";
import { submitInquiry } from "@/lib/public.functions";
import type { InquiryInput } from "@/lib/validation";

export type EnquiryResult = { ok: true } | { ok: false; error: string };

export const RECEIVED_MESSAGE =
  "Your enquiry has been received. Our senior advisory team will review your scope and follow up directly.";

const UNREACHABLE = "Your enquiry was not sent. Please use the email or phone number below.";

/** The one client path for every enquiry form. Resolves ok only when the server stored it. */
export async function submitEnquiry(input: InquiryInput): Promise<EnquiryResult> {
  try {
    const res = await submitInquiry({ data: input });
    if (res?.ok === true) return { ok: true };
    return { ok: false, error: res?.error || UNREACHABLE };
  } catch {
    return { ok: false, error: UNREACHABLE };
  }
}

/** A mailto: link carrying everything the visitor typed, for when submission fails. */
export function enquiryMailto(input: InquiryInput): string {
  const subject = `Advisory enquiry${input.service ? `: ${input.service}` : ""}`;
  const fields: [string, string | undefined][] = [
    ["Name", input.full_name],
    ["Email", input.email],
    ["Organisation", input.company_name],
    ["Phone", input.phone],
    ["Entity type", input.entity_type],
    ["Jurisdiction", input.jurisdiction],
    ["Service", input.service],
  ];
  const lines = fields.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  const body = [...lines, "", input.message].join("\n");
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
