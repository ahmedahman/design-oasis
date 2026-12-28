import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { Parallax } from "@/components/motion";
import { JumpList } from "@/components/shared/jump-list";
import { Plate } from "@/components/shared/plate";
import { Button } from "@/components/ui/button";
import { ServiceModel } from "@/features/services/components/service-model";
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
    "Real estate development, design and build, and architecture and master planning from Design Oasis in Abuja.",
};

export default async function ServicesPage() {
  const projects = await getProjects();
  const bySlug = new Map(projects.map((project) => [project.slug, project]));

  // Each sector is pictured by the first project filed under it, as a small
  // print at the end of its row: always on view, so nothing has to be hovered
  // to be seen and nothing floats over the words. A sector with no project yet
  // is listed in words only.
  const sectorProjects = SECTORS.map((sector) => ({
    ...sector,
    projects: projects.filter((project) => project.sector === sector.slug),
  }));

  return (
    <>
      <PageHeader
        title="Services"
        lede="We work as a developer, as a design-and-build contractor, and as architects. A single project often uses two of these."
        aside={
          <JumpList
            entries={SERVICES.map((service) => ({
              href: `#${service.id}`,
              label: service.title,
            }))}
          />
        }
      />

      {SERVICES.map((service, i) => {
        const project = bySlug.get(service.project);
        // Each service has a study model of what it does, with one of the
        // firm's projects under it. Alternate their side so three sections
        // read as a sequence, not the same section three times.
        const imageFirst = i % 2 === 1;

        return (
          <Section key={service.id} id={service.id} tone={i % 2 === 0 ? "muted" : "canvas"}>
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-x-10">
              <div
                className={cn(
                  "lg:col-span-5",
                  imageFirst ? "lg:col-start-8 lg:row-start-1" : "lg:col-start-1",
                )}
              >
                <div>
                  <h2 className="font-display text-4xl leading-[1.08] tracking-tight text-balance md:text-5xl">
                    {service.title}
                  </h2>
                  <p className="font-display mt-8 text-2xl leading-[1.25] tracking-tight text-balance">
                    {service.summary}
                  </p>
                </div>
                <ul className="mt-9">
                  {service.points.map((point) => (
                    <li key={point} className="border-border border-t py-4">
                      <span className="text-muted">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={cn(
                  "lg:col-span-6",
                  imageFirst ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-7",
                )}
              >
                <figure>
                  <ServiceModel kind={service.id} className="aspect-[5/4] w-full" />
                  <figcaption className="text-muted border-border mt-4 border-t pt-3 text-sm">
                    Study model
                  </figcaption>
                </figure>
                {project && (
                  <Parallax
                    depth={DEPTH.near / 2}
                    className={cn(
                      "mt-10 sm:w-3/5",
                      !imageFirst && "sm:ml-auto",
                      "max-lg:transform-none!",
                    )}
                  >
                    <Plate
                      src={project.cover.src}
                      alt={project.cover.alt}
                      title={project.title}
                      meta={project.models
                        .map((model) => DEVELOPMENT_MODELS[model].label)
                        .join(" + ")}
                      href={ROUTES.project(project.slug)}
                      sizes="(max-width: 640px) 100vw, 30vw"
                    />
                  </Parallax>
                )}
              </div>
            </div>
          </Section>
        );
      })}

      <Section rules>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div>
            <h2 className="font-display text-4xl leading-[1.08] tracking-tight text-balance md:text-5xl">
              Sectors
            </h2>
            <p className="text-muted mt-6 max-w-sm">Open a sector to see the projects in it.</p>
            <Button asChild variant="outline" className="mt-9">
              <Link href={ROUTES.projects}>All projects</Link>
            </Button>
          </div>

          <div>
            <ul>
              {sectorProjects.map((sector) => {
                const count = sector.projects.length;
                const row = (
                  <>
                    <span className="flex-1">
                      <span className="font-display group-hover:text-lime-text block text-2xl tracking-tight transition-colors md:text-3xl">
                        {sector.label}
                      </span>
                      <span className="text-muted mt-1 block text-sm">{sector.blurb}</span>
                    </span>
                    <span className="text-muted text-label tracking-label shrink-0 uppercase max-sm:hidden">
                      {count ? `${count} ${count === 1 ? "project" : "projects"}` : "None yet"}
                    </span>
                    <span className="bg-surface-muted relative aspect-[4/3] w-20 shrink-0 self-center overflow-hidden md:w-28">
                      {count > 0 && (
                        <Image
                          src={sector.projects[0].cover.src}
                          alt=""
                          fill
                          sizes="7rem"
                          className="object-cover transition-[scale] duration-500 group-hover:scale-105"
                        />
                      )}
                    </span>
                  </>
                );

                return (
                  <li key={sector.slug} className="border-border border-t">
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
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}
