import { describe, expect, it } from "vitest";
import { inquirySchema, siteSettingsSchema, slugify } from "./validation";

const base = {
  site_title: "Méntämark",
  site_description: "UAE compliance advisory firm",
  contact_recipient_email: "info@mentamark.com",
};

describe("site settings validation", () => {
  it("accepts a valid GTM id", () =>
    expect(siteSettingsSchema.safeParse({ ...base, gtm_id: "GTM-AB12CD3" }).success).toBe(true));
  it("rejects a script tag in the GTM field", () =>
    expect(
      siteSettingsSchema.safeParse({ ...base, gtm_id: "<script>alert(1)</script>" }).success,
    ).toBe(false));
  it("rejects a malformed GA4 id", () =>
    expect(siteSettingsSchema.safeParse({ ...base, ga4_id: "UA-12345-1" }).success).toBe(false));
  it("rejects a non-Google maps URL", () =>
    expect(
      siteSettingsSchema.safeParse({
        ...base,
        google_maps_embed_url: "https://evil.com/maps/embed?pb=x",
      }).success,
    ).toBe(false));
  it("clears empty IDs to null", () => {
    const r = siteSettingsSchema.parse({ ...base, meta_pixel_id: "" });
    expect(r.meta_pixel_id).toBeNull();
  });
});

describe("contact inquiry validation", () => {
  const ok = { full_name: "Jane Doe", email: "jane@bank.ae", message: "We need a gap assessment." };
  it("accepts a valid inquiry", () => expect(inquirySchema.safeParse(ok).success).toBe(true));
  it("rejects a filled honeypot", () =>
    expect(inquirySchema.safeParse({ ...ok, website: "spam" }).success).toBe(true));
  it("rejects an invalid email", () =>
    expect(inquirySchema.safeParse({ ...ok, email: "nope" }).success).toBe(false));
  it("rejects an unknown sector", () =>
    expect(inquirySchema.safeParse({ ...ok, entity_type: "OTHER" }).success).toBe(false));
});

describe("slugify", () => {
  it("slugifies a service title", () => {
    expect(slugify("AML/CFT/CPF Compliance Advisory")).toBe("aml-cft-cpf-compliance-advisory");
  });

  it("lowercases and removes diacritics", () => {
    expect(slugify("M\u00EBntamark")).toBe("mentamark");
  });

  it("collapses multiple separators and trims edges", () => {
    expect(slugify("  Risk   Assessment  &  Advisory  ")).toBe("risk-assessment-advisory");
  });

  it("handles empty string", () => {
    expect(slugify("")).toBe("");
  });
});
