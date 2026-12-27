import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { Reveal, RevealItem } from "@/components/motion";
import { Plate } from "@/components/shared/plate";
import { SectionHeading } from "@/components/shared/section-heading";
import { EnquiryForm } from "@/features/enquiries/components/enquiry-form";
import { JvDiagram } from "@/features/partner/components/jv-diagram";
import { ADVANTAGES, RETURN_OPTIONS } from "@/lib/config/partner";
import { ROUTES } from "@/lib/constants/routes";
import { getProjectBySlug } from "@/lib/data/projects";

export const metadata: Metadata = {
  title: "Partner with us",
  description:
    "Landowner-friendly joint venture and Build–Operate–Transfer structures. Contribute land as equity and take completed units, profit share, fixed returns or long-term income.",
};

/** The scheme that shows the model best: land in as equity, operated under BOT. */
const EXAMPLE = "kano-golf-resort";

export default async function PartnerPage() {
  const example = await getProjectBySlug(EXAMPLE);

  return (
    <>
      <PageHeader
        eyebrow="For landowners"
        title="Your land is the equity. We bring everything else."
        lede="Selling land realises its value once. Developing it realises value every year it stands. A joint venture lets you keep the upside without carrying the execution."
        media={
          example && (
            <Plate
              src={example.cover.src}
              alt={example.cover.alt}
              number="Fig. 01"
              title={`${example.title}: land in as equity, run under BOT`}
              meta={example.facts.find((fact) => fact.label === "Site area")?.value}
              href={ROUTES.project(example.slug)}
              aspect="aspect-[4/3] md:aspect-[21/9]"
              sizes="100vw"
              preload
            />
          )
        }
      />

      <Section id="structure" tone="surface">
        <SectionHeading
          layout="split"
          eyebrow="The structure"
          title="How a joint venture works."
          lede="Two contributions, one project company, and terms agreed before anything is drawn. The land stays yours on paper until the structure you signed says otherwise."
        />
        <div className="mt-16 md:mt-20">
          <JvDiagram returnsHref="#returns" />
        </div>
      </Section>

      <Section id="returns" rules>
        <SectionHeading
          layout="split"
          eyebrow="Your return"
          title="Four ways to take it."
          lede="The right structure depends on whether you want certainty, upside, or income — and we will model all of them before you decide."
        />
        <Reveal stagger className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {RETURN_OPTIONS.map((option, i) => (
            <RevealItem key={option.title} className="border-border border-t pt-6">
              <p className="text-muted-light text-[10px] tracking-[0.2em] uppercase">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="font-display mt-4 text-2xl tracking-tight">{option.title}</h3>
              <p className="text-muted mt-3">{option.detail}</p>
            </RevealItem>
          ))}
        </Reveal>
      </Section>

      <Section tone="dark" rules>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-lime text-[10px] tracking-[0.2em] uppercase">Why us</p>
            <h2 className="font-display mt-5 text-4xl leading-[1.08] tracking-tight text-balance md:text-5xl">
              Design creativity, financial discipline.
            </h2>
          </div>
          <Reveal stagger>
            <ul>
              {ADVANTAGES.map((advantage) => (
                <RevealItem key={advantage} as="li" className="border-light/15 border-t py-5">
                  <span className="text-light/80">{advantage}</span>
                </RevealItem>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      <Section id="submit" tone="surface">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <SectionHeading
            layout="stacked"
            eyebrow="Start here"
            title="Submit your land."
            lede="Tell us where it is and roughly how large. We will come back with an honest read on what it could carry — and whether a JV is the right route at all."
          />
          <Reveal delay={0.1}>
            <EnquiryForm kind="LAND" />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
