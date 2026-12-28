import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { Plate } from "@/components/shared/plate";
import { SectionHeading } from "@/components/shared/section-heading";
import { EnquiryForm } from "@/features/enquiries/components/enquiry-form";
import { JvDiagram } from "@/features/partner/components/jv-diagram";
import { JvModel } from "@/features/partner/components/jv-model";
import { ADVANTAGES, RETURN_OPTIONS } from "@/lib/config/partner";
import { ROUTES } from "@/lib/constants/routes";
import { getProjectBySlug } from "@/lib/data/projects";

export const metadata: Metadata = {
  title: "Partner with us",
  description:
    "Develop your land with Design Oasis in a joint venture or Build–Operate–Transfer deal. You put in the land and take your return as units, profit, cash or income.",
};

/** The scheme that shows the model best: land in as equity, operated under BOT. */
const EXAMPLE = "kano-golf-resort";

export default async function PartnerPage() {
  const example = await getProjectBySlug(EXAMPLE);

  return (
    <>
      <PageHeader
        title="Develop your land with us"
        lede="If you own land and want more from it than a one-off sale, we can develop it with you in a joint venture. You keep a stake in what gets built, and we do the design, planning, financing and construction."
        media={
          example && (
            <Plate
              src={example.cover.src}
              alt={example.cover.alt}
              title={`${example.title}, a joint venture and BOT project`}
              meta={example.facts.find((fact) => fact.label === "Site area")?.value}
              href={ROUTES.project(example.slug)}
              aspect="aspect-[4/3] md:aspect-[21/9]"
              sizes="100vw"
              preload
            />
          )
        }
      />

      <Section id="structure" tone="muted">
        <SectionHeading
          layout="split"
          title="How a joint venture works"
          lede="You contribute the land and we contribute the work. Both go into a project company, and the terms are agreed in writing before design starts."
        />
        <JvModel className="mt-12 aspect-[4/3] w-full md:mt-16 lg:aspect-[2/1]" />
        <div className="mt-12 md:mt-16">
          <JvDiagram returnsHref="#returns" />
        </div>
      </Section>

      <Section id="returns" rules>
        <SectionHeading
          layout="split"
          title="How you get paid"
          lede="There are four ways to take your return. We can model each one for your site before you choose."
        />
        <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {RETURN_OPTIONS.map((option) => (
            <div key={option.title} className="border-border border-t pt-6">
              <h3 className="font-display text-2xl tracking-tight">{option.title}</h3>
              <p className="text-muted mt-3">{option.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="muted" rules>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <h2 className="font-display text-4xl leading-[1.08] tracking-tight text-balance md:text-5xl">
              Why work with us
            </h2>
          </div>
          <div>
            <ul>
              {ADVANTAGES.map((advantage) => (
                <li key={advantage} className="border-border border-t py-5">
                  <span>{advantage}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="submit">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <SectionHeading
            layout="stacked"
            title="Tell us about your land"
            lede="Send us the location and rough size. We will tell you what could be built there and whether a joint venture makes sense."
          />
          <div>
            <EnquiryForm kind="LAND" />
          </div>
        </div>
      </Section>
    </>
  );
}
