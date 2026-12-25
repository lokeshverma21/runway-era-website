import { useReducedMotion } from "@/hooks/useReducedMotion";

const TICKER_ITEMS = [
  "Runway Era",
  "Women",
  "Men",
  "Kids",
  "Topwear",
  "Bottomwear",
  "Winterwear",
  "Everyday Essentials",
  "Style That Sets The Trend",
];

function EditorialMarquee() {
  const prefersReducedMotion = useReducedMotion();

  const row = (prefix) => (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={prefix === "dup"}>
      {TICKER_ITEMS.map((item) => (
        <span
          key={`${prefix}-${item}`}
          className="inline-flex items-center gap-8 whitespace-nowrap font-display text-xs sm:text-sm font-medium uppercase tracking-[0.2em]"
        >
          <span>{item}</span>
          <span className="h-1.5 w-1.5 rotate-45 bg-[#cbb69b]" aria-hidden="true" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="group relative overflow-hidden border-b border-border-strong bg-surface-inverse py-3.5 text-neutral-100">
      <div
        className={
          prefersReducedMotion
            ? "flex items-center overflow-x-auto no-scrollbar px-6"
            : "flex w-max animate-[marquee_34s_linear_infinite] group-hover:[animation-play-state:paused]"
        }
      >
        {row("main")}
        {!prefersReducedMotion && row("dup")}
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

export default EditorialMarquee;
