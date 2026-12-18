import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { company, differentiators } from "@/lib/content";
import { SilkBackdrop } from "@/components/site/SilkBackdrop";
import {
  CountUpStat,
  HairlineDraw,
  MaskedLineReveal,
  StaggerReveal,
} from "@/components/site/MotionPrimitives";
import { ArrowUpRight, NIcon, type NIconName } from "@/components/icons/nvidia";

const VALUE_ICONS: Record<string, NIconName> = {
  Integrity: "CheckCircle",
  Independence: "Eye",
  Expertise: "CheckmarkBadge",
  Practicality: "Wrench",
  Confidentiality: "LockClosed",
};

const DIFFERENTIATOR_ICONS: NIconName[] = [
  "Eye",
  "HandOpen",
  "World",
  "Sliders",
  "ListCheckmark",
  "LockClosed",
];

export const PEARL_CARD =
  "relative h-full rounded-[12px] border border-[#CBD5E1]/90 bg-white/88 backdrop-blur-md shadow-[0_14px_34px_-18px_rgba(12,20,64,0.18)]";

export function GoldTab() {
  return (
    <span
      aria-hidden
      className="absolute left-0 top-0 h-[7px] w-16 rounded-tl-[11px] bg-[#F5B335]"
      style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 9px) 100%, 0 100%)" }}
    />
  );
}

export function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="font-editorial max-w-3xl text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0C1440]"
    >
      <MaskedLineReveal>{children}</MaskedLineReveal>
    </h2>
  );
}

export function CredentialStrip() {
  return (
    <dl className="mt-10 grid gap-6 border-t border-white/15 pt-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-white/15">
      {company.proofPoints.map((point) => (
        <div key={point.value} className="sm:px-6 sm:first:pl-0">
          <dt className="font-editorial text-2xl font-semibold tabular-nums leading-none text-[#F5B335] lg:text-3xl">
            {point.value === "70+" ? <CountUpStat target={70} suffix="+" /> : point.value}
          </dt>
          <dd className="font-jakarta mt-2 max-w-xs text-sm leading-relaxed text-[#CBD5E1]">
            {point.label}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function PurposeSection() {
  return (
    <section aria-labelledby="purpose-heading" className="py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <SectionHeading id="purpose-heading">Trust is built on how you operate.</SectionHeading>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <StaggerReveal className="lg:col-span-5">
            <div className={`${PEARL_CARD} p-8 lg:p-10`}>
              <GoldTab />
              <h3 className="font-jakarta text-sm font-semibold text-[#1E2A68]">Vision</h3>
              <p className="font-editorial mt-4 text-pretty text-2xl font-semibold leading-snug text-[#0C1440]">
                {company.vision}
              </p>
            </div>
          </StaggerReveal>
          <StaggerReveal index={1} className="lg:col-span-7">
            <div className="relative h-full rounded-[12px] border border-[#2A3B8F]/70 bg-[#0C1440] bg-[radial-gradient(120%_90%_at_85%_0%,rgba(61,84,190,0.38),transparent_60%),radial-gradient(90%_80%_at_0%_100%,rgba(245,179,53,0.12),transparent_60%)] p-8 text-white shadow-[0_20px_44px_-18px_rgba(12,20,64,0.45)] lg:p-10">
              <GoldTab />
              <h3 className="font-jakarta text-sm font-semibold text-[#F5B335]">Mission</h3>
              <p className="font-editorial mt-4 max-w-2xl text-pretty text-2xl font-semibold leading-snug lg:text-3xl">
                {company.mission}
              </p>
            </div>
          </StaggerReveal>
        </div>

        <HairlineDraw className="mt-12 bg-[#CBD5E1]" />
        <ul
          aria-label="Core values"
          className="grid gap-6 pt-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
        >
          {company.values.map((value, i) => (
            <li key={value}>
              <StaggerReveal index={i} className="flex items-center gap-3 lg:block">
                <NIcon
                  name={VALUE_ICONS[value] ?? "CheckCircle"}
                  size={22}
                  className="shrink-0 text-[#1E2A68]"
                />
                <p className="font-editorial text-lg font-semibold text-[#0C1440] lg:mt-3">
                  {value}
                </p>
              </StaggerReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function WhySection() {
  return (
    <section aria-labelledby="why-heading" className="py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <p className="font-jakarta mb-3 text-sm font-semibold text-[#1E2A68]">Why Méntämark</p>
        <SectionHeading id="why-heading">We understand both sides of compliance.</SectionHeading>

        <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {differentiators.map((item, i) => (
            <li key={item.title}>
              <StaggerReveal index={i % 3} className="h-full">
                <div className={`${PEARL_CARD} p-7`}>
                  <GoldTab />
                  <NIcon
                    name={DIFFERENTIATOR_ICONS[i] ?? "CheckCircle"}
                    size={24}
                    className="text-[#1E2A68]"
                  />
                  <h3 className="font-editorial mt-5 text-balance text-xl font-semibold text-[#0C1440]">
                    {item.title}
                  </h3>
                  <p className="font-jakarta mt-2 text-sm font-medium text-[#0C1440]">{item.text}</p>
                  <p className="font-jakarta mt-2 text-pretty text-sm leading-relaxed text-[#475569]">
                    {item.detail}
                  </p>
                </div>
              </StaggerReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
