import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { DriftRow } from "@/components/motion";
import { Plate } from "@/components/shared/plate";
import { SectionHeading } from "@/components/shared/section-heading";
import { TeamGrid } from "@/features/studio/components/team-grid";
import { SECTOR_LABELS } from "@/lib/config/sectors";
import { CORE_VALUES, CORPORATE, MISSION, VISION } from "@/lib/config/studio";
import { ROUTES } from "@/lib/constants/routes";
import { getProjects } from "@/lib/data/projects";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Design Oasis Limited is an architecture and real estate development firm in Maitama, Abuja. Our team, vision, values and company details.",
};

export default async function StudioPage() {
  const projects = await getProjects();

  return (
    <>
      <PageHeader
        title="About the studio"
        lede="Design Oasis is a small architecture and development firm in Maitama, Abuja. We work in Abuja, Lagos and across northern Nigeria."
      />

      {/* The work, pinned up along one wall. Scrolling down walks along it. */}
      <Section bleed className="pt-0 pb-20 md:pb-28" aria-label="Selected work">
        <DriftRow trackClassName="gap-6 px-gutter md:gap-8">
          {projects.map((project, i) => (
            <Plate
              key={project.slug}
              src={project.cover.src}
              alt={project.cover.alt}
              title={project.title}
              meta={SECTOR_LABELS[project.sector]}
              href={ROUTES.project(project.slug)}
              sizes="(max-width: 768px) 80vw, 26rem"
              className={cn(
                "w-strip scroll-ml-gutter max-w-[80vw] shrink-0 snap-start",
                // Alternate heights, so the strip reads as prints pinned up by
                // hand rather than a carousel.
                i % 2 === 1 && "mt-16",
              )}
            />
          ))}
        </DriftRow>
      </Section>

      <Section tone="muted" rules>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <h2 className="text-muted text-lg">Our vision</h2>
            <p className="font-display mt-4 text-3xl leading-[1.15] tracking-tight text-balance md:text-4xl">
              {VISION}
            </p>
          </div>
          <div>
            <h2 className="text-muted mb-4 text-lg">Our mission</h2>
            <ul>
              {MISSION.map((item) => (
                <li key={item} className="border-border border-t py-5">
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading layout="split" title="Our values" />
        <div className="mt-14 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {CORE_VALUES.map((value) => (
            <div key={value.title} className="border-border border-t pt-6">
              <h3 className="font-display text-2xl tracking-tight">{value.title}</h3>
              <p className="text-muted mt-3">{value.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="muted" rules>
        <SectionHeading layout="split" title="Our team" />
        <div className="mt-14">
          <TeamGrid />
        </div>
      </Section>

      <Section>
        <SectionHeading layout="split" title="Company details" />
        <div className="mt-12">
          <dl className="grid gap-x-12 sm:grid-cols-2">
            {CORPORATE.map((row) => (
              <div
                key={row.label}
                className="border-border flex items-baseline justify-between gap-6 border-b py-4"
              >
                <dt className="text-muted text-label tracking-label uppercase">{row.label}</dt>
                <dd className="text-right">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
    </>
  );
}
