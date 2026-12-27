import { DrawRule, Reveal, RevealItem } from "@/components/motion";
import { JV_CONTRIBUTIONS, JV_PROJECT } from "@/lib/config/partner";
import { cn } from "@/lib/utils/cn";

/**
 * The joint venture as a drawing: two contributions either side, a line from
 * each drawn into the project company at the centre, and a line out of it down
 * to the returns. The lines draw in the order the deal happens: both sides
 * arrive, then value leaves.
 *
 * Side by side on large screens. On small ones the same parts stack, and the
 * connectors turn vertical.
 */
export function JvDiagram({ returnsHref }: { returnsHref: string }) {
  const [landowner, developer] = JV_CONTRIBUTIONS;

  return (
    <div className="flex flex-col items-center">
      <div className="grid w-full items-center lg:grid-cols-[minmax(0,1fr)_minmax(3rem,0.5fr)_minmax(0,0.9fr)_minmax(3rem,0.5fr)_minmax(0,1fr)]">
        <Contribution party={landowner.party} items={landowner.items} />
        <Connector from="start" />
        {/* The centre column stretches to the row's height: an empty cell above
            the node and the outgoing line below it share the slack equally, so
            the node sits level with the connectors and the line leaves from its
            bottom edge rather than from the bottom of the taller card. */}
        <div className="flex flex-col items-center lg:self-stretch">
          <div className="hidden flex-1 lg:block" />
          <Reveal delay={0.3} className="bg-dark text-light relative w-full p-8 md:p-10">
            <span aria-hidden className="border-lime absolute inset-2 border" />
            <p className="text-lime relative text-[10px] tracking-[0.2em] uppercase">The JV</p>
            <h3 className="font-display relative mt-4 text-2xl leading-tight tracking-tight md:text-3xl">
              {JV_PROJECT.title}
            </h3>
            <p className="text-light/70 relative mt-4 text-sm leading-relaxed">
              {JV_PROJECT.detail}
            </p>
          </Reveal>
          <div className="text-lime-text hidden flex-1 lg:block">
            <DrawRule axis="y" delay={0.6} />
          </div>
        </div>
        <Connector from="end" />
        <Contribution party={developer.party} items={developer.items} />
      </div>

      <div className="text-lime-text hidden h-16 lg:block">
        <DrawRule axis="y" delay={0.9} />
      </div>
      <Reveal delay={0.9} className="max-lg:mt-12">
        <a
          href={returnsHref}
          className="border-border hover:border-lime hover:text-lime-text flex items-baseline gap-3 border px-5 py-3 text-[10px] tracking-[0.2em] uppercase transition-colors"
        >
          Your return: four ways to take it
          <span aria-hidden>↓</span>
        </a>
      </Reveal>
    </div>
  );
}

function Contribution({ party, items }: { party: string; items: readonly string[] }) {
  return (
    <Reveal stagger className="border-lime border-t pt-6">
      <RevealItem>
        <h3 className="font-display text-2xl tracking-tight">{party}</h3>
      </RevealItem>
      <ul className="mt-6 flex flex-col gap-3">
        {items.map((item) => (
          <RevealItem key={item} as="li" className="text-muted border-border border-b pb-3">
            {item}
          </RevealItem>
        ))}
      </ul>
    </Reveal>
  );
}

/** A line into the centre node: across on large screens, down on small ones. */
function Connector({ from }: { from: "start" | "end" }) {
  return (
    <div className="text-lime-text flex items-center justify-center self-stretch">
      <div className="flex h-14 items-center justify-center lg:hidden">
        <DrawRule axis="y" from={from} delay={0.2} />
      </div>
      <div
        className={cn("hidden w-full items-center lg:flex", from === "end" && "flex-row-reverse")}
      >
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
        <DrawRule axis="x" from={from} delay={0.2} />
      </div>
    </div>
  );
}
