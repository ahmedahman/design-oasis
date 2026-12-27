import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion";
import { TitleBlock } from "@/features/contact/components/title-block";
import { EnquiryForm } from "@/features/enquiries/components/enquiry-form";
import { SITE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Talk to Design Oasis — ${SITE.addressLine}. ${SITE.email}, ${SITE.phoneDisplay}.`,
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Get in touch"
        title="Start a conversation."
        lede="A project, a site, or a question about how a joint venture would work on your land — all of it starts the same way."
      />

      <Section className="pt-0">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.4fr] lg:items-start lg:gap-20">
          <TitleBlock />

          <Reveal delay={0.1}>
            <EnquiryForm kind="CONTACT" />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
