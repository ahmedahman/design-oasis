import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { Section } from "@/components/layout/section";
import { TitleBlock } from "@/features/contact/components/title-block";
import { EnquiryForm } from "@/features/enquiries/components/enquiry-form";
import { SITE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact Design Oasis at ${SITE.addressLine}. ${SITE.email}, ${SITE.phoneDisplay}.`,
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact us"
        lede="Write to us about a project, a piece of land, or anything else. You can also call or message us on WhatsApp."
      />

      <Section className="pt-0">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.4fr] lg:items-start lg:gap-20">
          <TitleBlock />

          <div>
            <EnquiryForm kind="CONTACT" />
          </div>
        </div>
      </Section>
    </>
  );
}
