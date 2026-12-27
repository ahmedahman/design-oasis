import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { HoverPreview, HoverPreviewItem, Parallax, Reveal, RevealItem } from "@/components/motion";
import { NumberedIndex } from "@/components/shared/numbered-index";
import { Plate } from "@/components/shared/plate";
import { Button } from "@/components/ui/button";
import { DEVELOPMENT_MODELS } from "@/lib/config/models";
import { DEPTH } from "@/lib/config/motion";
import { SECTORS } from "@/lib/config/sectors";
import { SERVICES } from "@/lib/config/services";
import { ROUTES } from "@/lib/constants/routes";
import { getProjects } from "@/lib/data/projects";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Design & Build, real estate development through joint ventures, and architectural design and master planning — the three ways Design Oasis is engaged.",
};

export default async function ServicesPage() {
  const projects = await getProjects();
  const bySlug = new Map(projects.map((project) => [project.slug, project]));

  // Each sector is pictured by the first project filed under it. A sector with
  // no project yet is listed in words only.
  const sectorProjects = SECTORS.map((sector) => ({
    ...sector,
    projects: projects.filter((project) => project.sector === sector.slug),
  }));
  const previews = Object.fromEntries(
    sectorProjects
      .filter((sector) => sector.projects.length)
      .map((sector) => [
        sector.slug,
        <Image
          key={sector.slug}
          src={sector.projects[0].cover.src}
          alt=""
          fill
          sizes="22rem"
          className="object-cover"
        />,
      ]),
  );

  return (
    <>
      <PageHeader
        eyebrow="What we do"
        title="Three ways in."
        lede="Most firms sell one of these. Design Oasis runs all three, which is why the drawing and the deal can be decided together."
        aside={
          <NumberedIndex
            entries={SERVICES.map((service) => ({
              href: `#${service.id}`,
              label: service.title,
            }))}
          />
        }
      />

      {SERVICES.map((service, i) => {
        const project = bySlug.get(service.project);
        // Alternate the picture's side so three sections read as a sequence,
        // not the same section three times.
        const imageFirst = i % 2 === 1;

        return (
          <Section key={service.id} id={service.id} tone={i % 2 === 0 ? "surface" : "canvas"}>
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-x-10">
              <Reveal
                stagger
                className={cn(
                  "lg:col-span-5",
                  imageFirst ? "lg:col-start-8 lg:row-start-1" : "lg:col-start-1",
                )}
              >
                <RevealItem>
                  <p className="text-muted-light text-[10px] tracking-[0.2em] uppercase">
                    {String(i + 1).padStart(2, "0")} — {service.subtitle}
                  </p>
                  <h2 className="font-display mt-5 text-4xl leading-[1.08] tracking-tight text-balance md:text-5xl">
                    {service.title}
                  </h2>
                  <p className="font-display mt-8 text-2xl leading-[1.25] tracking-tight text-balance">
                    {service.summary}
                  </p>
                </RevealItem>
                <ul className="mt-9">
                  {service.points.map((point) => (
                    <RevealItem key={point} as="li" className="border-border border-t py-4">
                      <span className="text-muted">{point}</span>
                    </RevealItem>
                  ))}
                </ul>
              </Reveal>

              {project && (
                <Parallax
                  depth={DEPTH.near / 2}
                  className={cn(
                    "lg:col-span-6",
                    imageFirst ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-7",
                    "max-lg:transform-none!",
                  )}
                >
                  <Plate
                    src={project.cover.src}
                    alt={project.cover.alt}
                    number={`Fig. ${String(i + 1).padStart(2, "0")}`}
                    title={project.title}
                    meta={project.models
                      .map((model) => DEVELOPMENT_MODELS[model].label)
                      .join(" + ")}
                    href={ROUTES.project(project.slug)}
                    aspect="aspect-[5/4]"
                  />
                </Parallax>
              )}
            </div>
          </Section>
        );
      })}

      <Section tone="dark" rules>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div>
            <p className="text-lime text-[10px] tracking-[0.2em] uppercase">Sectors</p>
            <h2 className="font-display mt-5 text-4xl leading-[1.08] tracking-tight text-balance md:text-5xl">
              Where the work sits.
            </h2>
            <p className="text-light/60 mt-6 max-w-sm">
              Six sectors from the company profile. Each one opens the projects filed under it.
            </p>
            <Button asChild variant="onDark" className="mt-9">
              <Link href={ROUTES.projects}>See the projects</Link>
            </Button>
          </div>

          <HoverPreview previews={previews}>
            <Reveal stagger>
              <ul>
                {sectorProjects.map((sector, i) => {
                  const count = sector.projects.length;
                  const row = (
                    <>
                      <span className="text-light/40 text-[10px] tracking-[0.16em] tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1">
                        <span className="font-display group-hover:text-lime block text-2xl tracking-tight transition-colors md:text-3xl">
                          {sector.label}
                        </span>
                        <span className="text-light/60 mt-1 block text-sm">{sector.blurb}</span>
                      </span>
                      <span className="text-light/50 shrink-0 text-[10px] tracking-[0.16em] uppercase">
                        {count ? `${count} ${count === 1 ? "project" : "projects"}` : "—"}
                      </span>
                    </>
                  );

                  return (
                    <RevealItem key={sector.slug} as="li" className="border-light/15 border-t">
                      <HoverPreviewItem id={sector.slug}>
                        {count ? (
                          <Link
                            href={ROUTES.projectsInSector(sector.slug)}
                            className="group flex items-baseline gap-6 py-6"
                          >
                            {row}
                          </Link>
                        ) : (
                          <div className="flex items-baseline gap-6 py-6">{row}</div>
                        )}
                      </HoverPreviewItem>
                    </RevealItem>
                  );
                })}
              </ul>
            </Reveal>
          </HoverPreview>
        </div>
      </Section>
    </>
  );
}
