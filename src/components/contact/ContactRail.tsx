import { getRouteApi } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Envelope, NIcon, World, type NIconName } from "@/components/icons/nvidia";
import { company } from "@/lib/content";
import { MAPS_RE } from "@/lib/validation";

const LINK =
  "flex min-h-[44px] items-center rounded-[4px] font-jakarta text-[15px] font-medium text-[#0C1440] transition-colors hover:text-[#1E2A68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B335]";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 border-t border-[#E2E8F0] py-4 first:border-t-0 first:pt-0 last:pb-0">
      <span className="mt-0.5 text-[#1E2A68]">{icon}</span>
      <div className="min-w-0">
        <dt className="font-jakarta text-xs font-semibold text-[#475569]">{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}

const icon = (name: NIconName) => <NIcon name={name} size={20} aria-hidden />;

const rootApi = getRouteApi("__root__");

function MapEmbed() {
  const data = rootApi.useLoaderData() as
    | { settings: { google_maps_embed_url: string | null } | null }
    | undefined;
  const url = data?.settings?.google_maps_embed_url;
  if (!url || !MAPS_RE.test(url)) return null;
  return (
    <iframe
      title="Office location map"
      src={url}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="aspect-[4/3] w-full rounded-[14px] border border-[#CBD5E1]"
    />
  );
}

export function ContactRail() {
  return (
    <aside aria-label="Direct contact details" className="space-y-6 lg:col-span-5">
      <div className="relative rounded-[14px] border border-[#CBD5E1]/90 bg-white/[0.88] p-7 backdrop-blur-md">
        <span
          aria-hidden
          className="absolute left-7 top-0 h-[7px] w-16 bg-[#F5B335]"
          style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 9px) 100%, 0 100%)" }}
        />
        <h2 className="font-editorial mb-6 mt-1 text-2xl font-semibold text-[#0C1440]">
          Direct contact
        </h2>
        <dl>
          <Row icon={<Envelope size={20} aria-hidden />} label="Email">
            <a href={`mailto:${company.email}`} className={LINK}>
              {company.email}
            </a>
          </Row>
          <Row icon={icon("ChatSingle")} label="Phone">
            {company.phones.map((p) => (
              <a key={p.href} href={`tel:${p.href}`} className={`${LINK} tabular-nums`}>
                {p.label}
              </a>
            ))}
          </Row>
          <Row icon={icon("Bank")} label="Office">
            <p className="mt-1 font-jakarta text-sm leading-relaxed text-[#334155]">
              {company.location}
            </p>
          </Row>
          <Row icon={<World size={20} aria-hidden />} label="Coverage">
            <p className="mt-1 text-pretty font-jakarta text-sm leading-relaxed text-[#334155]">
              {company.coverage}
            </p>
          </Row>
        </dl>
      </div>

      <div className="rounded-[14px] bg-[#0C1440] p-7 text-white">
        <NIcon name="LockClosed" size={24} aria-hidden className="text-[#F5B335]" />
        <h2 className="font-editorial mt-4 text-xl font-semibold">
          Independence and confidentiality
        </h2>
        <div aria-hidden className="my-4 h-[2px] w-9 bg-[#F5B335]" />
        <p className="text-pretty font-jakarta text-sm leading-relaxed text-[#CBD5E1]">
          We are an independent advisory and assurance firm and keep every engagement confidential.
          We do not provide legal opinions, regulatory approvals or regulatory representations.
        </p>
      </div>

      <MapEmbed />
    </aside>
  );
}
