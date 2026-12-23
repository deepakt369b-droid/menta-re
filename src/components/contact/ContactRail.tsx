import { getRouteApi } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { company } from "@/lib/content";
import { MAPS_RE } from "@/lib/validation";

const LINK =
  "flex min-h-11 items-center text-lg font-semibold text-brand underline-offset-4 hover:underline";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-border py-5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 leading-relaxed">{children}</dd>
    </div>
  );
}

const rootApi = getRouteApi("__root__");

function MapEmbed() {
  const data = rootApi.useLoaderData() as
    { settings: { google_maps_embed_url: string | null } | null } | undefined;
  const url = data?.settings?.google_maps_embed_url;
  if (!url || !MAPS_RE.test(url)) return null;
  return (
    <iframe
      title="Office location map"
      src={url}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="mt-8 aspect-[4/3] w-full rounded border border-border"
    />
  );
}

export function ContactRail() {
  return (
    <aside
      aria-label="Direct contact details"
      className="lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9"
    >
      <h2 className="mb-6 text-2xl text-brand">Direct contact</h2>
      <dl>
        <Row label="Email">
          <a href={`mailto:${company.email}`} className={LINK}>
            {company.email}
          </a>
        </Row>
        <Row label="Phone">
          {company.phones.map((p) => (
            <a key={p.href} href={`tel:${p.href}`} className={`${LINK} tabular-nums`}>
              {p.label}
            </a>
          ))}
        </Row>
        <Row label="Office">{company.location}</Row>
        <Row label="Coverage">
          <span>{company.coverage}</span>
        </Row>
      </dl>
      <div className="border-t border-border pt-6">
        <h2 className="text-xl text-brand">Independence and confidentiality</h2>
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
          We are an independent advisory and assurance firm and keep every engagement confidential.
          We do not provide legal opinions, regulatory approvals or regulatory representations.
        </p>
      </div>
      <MapEmbed />
    </aside>
  );
}
