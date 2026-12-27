import { DrawRule, Reveal } from "@/components/motion";
import { SITE } from "@/lib/config/site";

/**
 * The studio's particulars, set as the title block in the corner of a drawing
 * sheet: a ruled box, one fact per row, a north point. It is the same block the
 * hero model's site plan carries, so the contact page closes on the drawing the
 * home page opened with.
 */
export function TitleBlock() {
  return (
    <Reveal className="border-foreground relative border">
      <div className="flex items-start justify-between gap-6 p-6 md:p-8">
        <div>
          <p className="text-lime-text text-[10px] tracking-[0.2em] uppercase">Studio</p>
          <p className="font-display mt-3 text-2xl leading-tight tracking-tight md:text-3xl">
            {SITE.legalName}
          </p>
        </div>
        <NorthPoint />
      </div>

      <dl>
        <Row label="Address">
          {SITE.address.street}
          <br />
          {SITE.address.district}, {SITE.address.city}, {SITE.address.region}
        </Row>
        <Row label="Email">
          <a href={`mailto:${SITE.email}`} className="hover:text-lime-text transition-colors">
            {SITE.email}
          </a>
        </Row>
        <Row label="Phone">
          <a href={`tel:+${SITE.phoneE164}`} className="hover:text-lime-text transition-colors">
            {SITE.phoneDisplay}
          </a>
          <br />
          <a
            href={`https://wa.me/${SITE.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="text-muted hover:text-lime-text text-sm transition-colors"
          >
            Message on WhatsApp
          </a>
        </Row>
      </dl>

      <div className="text-foreground">
        <DrawRule />
      </div>
      <div className="flex items-center justify-between gap-6 px-6 py-4 md:px-8">
        <span className="text-muted-light text-[10px] tracking-[0.2em] uppercase tabular-nums">
          Sheet C-01
        </span>
        <a
          href={SITE.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="hover:text-lime-text text-[10px] tracking-[0.2em] uppercase transition-colors"
        >
          Open in maps <span aria-hidden>↗</span>
        </a>
      </div>
    </Reveal>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-foreground grid grid-cols-[7rem_1fr] border-t md:grid-cols-[9rem_1fr]">
      <dt className="border-foreground text-muted border-r px-6 py-4 text-[10px] tracking-[0.16em] uppercase md:px-8">
        {label}
      </dt>
      <dd className="px-6 py-4 leading-relaxed md:px-8">{children}</dd>
    </div>
  );
}

/** A north point, as drawn on the site plan. */
function NorthPoint() {
  return (
    <svg viewBox="0 0 40 52" className="text-foreground h-12 w-auto shrink-0" aria-hidden>
      <circle cx="20" cy="32" r="18" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M20 14 L27 40 L20 35 L13 40 Z" className="fill-lime" />
      <path d="M20 14 L13 40 L20 35 Z" fill="currentColor" />
      <text
        x="20"
        y="9"
        textAnchor="middle"
        fontSize="9"
        fill="currentColor"
        className="font-sans tracking-widest"
      >
        N
      </text>
    </svg>
  );
}
