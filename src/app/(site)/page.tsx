import Link from "next/link";

import { Section } from "@/components/layout/section";
import { Parallax } from "@/components/motion";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { HeroSection } from "@/features/hero/hero-section";
import { MaterialBoard } from "@/features/materials/components/material-board";
import { ProjectCard } from "@/features/projects/components/project-card";
import { TeamGrid } from "@/features/studio/components/team-grid";
import { SERVICES } from "@/lib/config/services";
import { DEPTH } from "@/lib/config/motion";
import { SITE } from "@/lib/config/site";
import { getFeaturedProjects } from "@/lib/data/projects";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export default async function HomePage() {
  const featured = await getFeaturedProjects(3);

  return (
    <>
      <HeroSection />

      {/* Everything from here scrolls up over the pinned hero. */}
      <div className="bg-canvas relative z-10">
        <Section id="approach" rules>
          <SectionHeading
            layout="split"
            title="Architects who also develop"
            lede={[
              SITE.description,
              "Our largest site in design is a 22-hectare golf resort in Kano. We have also designed six high-speed rail terminals across Nigeria.",
            ]}
          />
        </Section>

        <Section id="work" tone="muted">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHeading layout="stacked" title="Recent projects" />
            <div>
              <Button asChild variant="outline">
                <Link href={ROUTES.projects}>All projects</Link>
              </Button>
            </div>
          </div>

          <div className="mt-16 grid gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {/* The middle column travels faster than its neighbours, so the
                row reads as prints pinned at different depths. Flat below lg,
                where there is no middle column. */}
            {featured.map((project, i) => (
              <Parallax
                key={project.id}
                depth={i % 3 === 1 ? DEPTH.near : DEPTH.far / 2}
                className={cn(i % 3 === 1 && "lg:mt-24", "max-lg:transform-none!")}
              >
                <ProjectCard project={project} priority={i === 0} />
              </Parallax>
            ))}
          </div>
        </Section>

        <Section id="materials">
          <SectionHeading
            layout="split"
            title="Materials in the model"
            lede="Every surface in the study model at the top of this page uses one of these six finishes."
          />
          <div className="mt-16 md:mt-20">
            <MaterialBoard />
          </div>
        </Section>

        <Section id="how" tone="muted" rules>
          <SectionHeading
            layout="split"
            title="What we do"
            lede="Some clients bring land they want developed. Others need a building designed, or designed and built. Many projects use more than one service."
          />
          <div className="mt-16 grid gap-x-10 gap-y-14 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <div key={service.id} className="border-border border-t pt-7">
                <h3 className="font-display text-3xl leading-tight tracking-tight">
                  {service.title}
                </h3>
                <p className="text-muted mt-4">{service.summary}</p>
                <Link
                  href={`${ROUTES.services}#${service.id}`}
                  className="text-lime-text hover:text-foreground mt-7 inline-block text-sm underline-offset-4 transition-colors hover:underline"
                >
                  Read more
                  <span className="sr-only"> about {service.title}</span>
                </Link>
              </div>
            ))}
          </div>
        </Section>

        <Section id="people">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHeading
              layout="stacked"
              title="Our team"
              lede="Led by Asmau Sani Shaaban, with architects and engineers at our office in Maitama."
            />
            <div>
              <Button asChild variant="outline">
                <Link href={ROUTES.studio}>About the studio</Link>
              </Button>
            </div>
          </div>
          <div className="mt-16">
            <TeamGrid bios={false} />
          </div>
        </Section>

        <Section id="landowners" tone="muted" rules>
          <div className="grid items-end gap-12 lg:grid-cols-2">
            <SectionHeading
              layout="stacked"
              title="Have land? Develop it with us"
              lede="In a joint venture you put in the land. We handle the design, planning, financing and construction, and you take your return as finished units, a share of the profit, cash, or rental income."
            />
            <div className="lg:justify-self-end">
              <Button asChild variant="accent" size="lg">
                <Link href={ROUTES.partner}>How a joint venture works</Link>
              </Button>
            </div>
          </div>
        </Section>
      </div>
    </>
  );
}
