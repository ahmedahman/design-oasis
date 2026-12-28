import Image from "next/image";

import { ImageReveal } from "@/components/motion";
import { TEAM } from "@/lib/config/studio";

/**
 * The people, with their faces. The portraits come from four different shoots
 * against four different backgrounds, so they are shown in monochrome to sit
 * together as one set, and take their colour back when you rest on them.
 *
 * The portraits in the company profile are cut off at the top of the head, so
 * they are framed wide (4:3), as the profile itself sets them: more shoulders
 * and background make the cut read as a crop rather than a mistake. The frame
 * holds them still (`depth={0}`), because the usual drift overscans the image
 * and would trim them further. Replace with full headshots when they arrive.
 */
export function TeamGrid({
  bios = true,
}: {
  /** Off for the short version on the home page. */ bios?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-8 md:gap-y-14 lg:grid-cols-4">
      {TEAM.map((member) => (
        <div key={member.name} className="group">
          <ImageReveal depth={0} className="bg-surface-muted relative aspect-[4/3] w-full">
            <Image
              src={member.photo}
              alt={`Portrait of ${member.name}`}
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover object-top grayscale transition-[filter] duration-700 group-hover:grayscale-0"
            />
          </ImageReveal>
          <div className="border-border mt-5 border-t pt-5">
            <h3 className="font-display text-xl leading-tight tracking-tight md:text-2xl">
              {member.name}
            </h3>
            <p className="text-lime-text text-label tracking-label mt-2 uppercase">{member.role}</p>
            {bios && "bio" in member && member.bio && (
              <p className="text-muted mt-4 text-xs leading-relaxed md:text-sm">{member.bio}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
