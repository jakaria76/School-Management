/** A section's heading over a line of kantha stitches. */
export function SectionTitle({ title, text, className = "" }: { title: string; text?: string; className?: string }) {
  return (
    <div data-reveal className={className}>
      <h2 className="title">{title}</h2>
      <span aria-hidden className="stitch mt-3" />
      {text && <p className="mt-4 max-w-2xl text-lg text-muted">{text}</p>}
    </div>
  );
}

/** A leaf of a tear-off calendar. */
export function DateLeaf({ day, month }: { day: string; month: string }) {
  return (
    <span className="block w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-white text-center shadow-sm">
      <span className="block bg-brand px-1 py-0.5 text-xs font-medium text-white">{month}</span>
      <span className="block font-display text-3xl leading-[1.5] font-bold text-brand">{day}</span>
    </span>
  );
}
