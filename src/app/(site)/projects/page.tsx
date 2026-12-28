import type { Metadata } from "next";

import { Section } from "@/components/layout/section";
import { PageHeader } from "@/components/layout/page-header";
import { ProjectsIndex } from "@/features/projects/components/projects-index";
import { parseView } from "@/features/projects/lib/views";
import { SECTORS, type SectorSlug } from "@/lib/config/sectors";
import { getProjects, getUsedSectors } from "@/lib/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects by Design Oasis: homes, hotels, mixed-use buildings, a golf resort and rail terminals across Nigeria.",
};

function parseSector(value: string | undefined): SectorSlug | null {
  return SECTORS.some((s) => s.slug === value) ? (value as SectorSlug) : null;
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; sector?: string }>;
}) {
  const params = await searchParams;
  const [projects, available] = await Promise.all([getProjects(), getUsedSectors()]);

  return (
    <>
      <PageHeader
        title="Projects"
        lede="Homes, hotels, a mixed-use tower, a golf resort and rail terminals. Each project lists how it was structured, such as a joint venture or design and build."
      />
      <Section className="pt-0">
        <ProjectsIndex
          projects={projects}
          available={available}
          initialView={parseView(params.view)}
          initialSector={parseSector(params.sector)}
        />
      </Section>
    </>
  );
}
