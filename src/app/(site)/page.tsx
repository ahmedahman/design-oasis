import Link from "next/link";

import { Section } from "@/components/layout/section";
import { Parallax, Reveal, RevealItem } from "@/components/motion";
import { SectionHeading } from "@/components/shared/section-heading";
import { StatBand } from "@/components/shared/stat-band";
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
            eyebrow="What we are"
            title="A developer that designs, not a consultant that advises."
            lede={[
              SITE.description,
              "Design Oasis works at the intersection of design excellence, development strategy and investment structuring — so the drawing and the deal are decided together, by the same people.",
            ]}
          />
          <Reveal delay={0.1} className="mt-14">
            <StatBand />
          </Reveal>
        </Section>

        <Section id="work" tone="surface">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHeading layout="stacked" eyebrow="Selected work" title="Recent projects" />
            <Reveal delay={0.1}>
              <Button asChild variant="outline">
                <Link href={ROUTES.projects}>All projects</Link>
              </Button>
            </Reveal>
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

        <Section id="materials" tone="muted">
          <SectionHeading
            layout="split"
            eyebrow="The sample board"
            title="Six finishes, chosen before the first wall."
            lede="Every room in the model above is built from this board. On our projects the palette is set at concept stage and costed alongside the structure, so the finishes are part of the feasibility rather than a late saving."
          />
          <div className="mt-16 md:mt-20">
            <MaterialBoard />
          </div>
        </Section>

        <Section id="how" rules>
          <SectionHeading
            layout="split"
            eyebrow="How we work"
            title="Three ways in."
            lede="Work reaches us three ways: as a site to develop, a brief to design, or a project to deliver end to end. The route in sets the structure, not the standard."
          />
          <Reveal stagger className="mt-16 grid gap-x-10 gap-y-14 lg:grid-cols-3">
            {SERVICES.map((service, i) => (
              <RevealItem key={service.id} className="border-border border-t pt-7">
                <p className="text-muted-light text-[10px] tracking-[0.2em] uppercase">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="font-display mt-5 text-3xl leading-tight tracking-tight">
                  {service.title}
                </h3>
                <p className="text-muted mt-4">{service.summary}</p>
                <Link
                  href={`${ROUTES.services}#${service.id}`}
                  className="text-lime-text hover:text-navy-950 mt-7 inline-block text-xs tracking-[0.12em] uppercase transition-colors"
                >
                  Read more
                  <span className="sr-only"> about {service.title}</span>
                </Link>
              </RevealItem>
            ))}
          </Reveal>
        </Section>

        <Section id="people" tone="surface">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHeading
              layout="stacked"
              eyebrow="The studio"
              title="The people who draw it."
              lede="An architectural engineer leading a small team of architects and engineers, based in Maitama."
            />
            <Reveal delay={0.1}>
              <Button asChild variant="outline">
                <Link href={ROUTES.studio}>Meet the studio</Link>
              </Button>
            </Reveal>
          </div>
          <div className="mt-16">
            <TeamGrid bios={false} />
          </div>
        </Section>

        <Section id="landowners" tone="dark" rules>
          <div className="grid items-end gap-12 lg:grid-cols-2">
            <SectionHeading
              layout="stacked"
              eyebrow="For landowners"
              title="Your land is the equity. We bring everything else."
              lede="Design leadership, development planning, financial modelling, investor coordination and execution — structured so you keep upside instead of selling it."
            />
            <Reveal delay={0.1} className="lg:justify-self-end">
              <Button asChild variant="accent" size="lg">
                <Link href={ROUTES.partner}>See how a JV works</Link>
              </Button>
            </Reveal>
          </div>
        </Section>
      </div>
    </>
  );
}
