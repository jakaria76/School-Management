// The near side of the hero's bridge, in the same coordinates as Bridge: the deck, and the river below.
const DECK = 480;
const body = (share: number) => `color-mix(in oklab, var(--brand) ${share}%, white)`;

/** Trees, palms and tin-roofed houses on the far bank; one piece is 480 wide. */
const BANK = "M0 0q16-14 34-8 8-14 24-10 14 3 16 12h10v-11l13-8 13 8v11h14q4-12 18-11 6-11 20-7 12 4 12 18h40q2-17 1-26-7-4-13 1 3-8 11-6-3-6-9-5 7-5 11 2 5-7 11-3-7 1-8 7 8-3 11 5-6-4-11 0 1 12 0 25h36v-9l11-7 11 7v9h22q6-13 20-10 8-12 24-6 14 5 15 16h67";

export function Road() {
  return (
    <svg viewBox="0 480 1440 112" aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-28 w-[90rem] max-w-none -translate-x-1/2 overflow-visible">
      <path d="M-960 486h3360v110H-960Z" fill="color-mix(in oklab, var(--brand) 82%, black)" />
      <g fill={body(72)} opacity="0.55">{Array.from({ length: 7 }, (_, i) => <path key={i} d={`${BANK}V4H0Z`} transform={`translate(${-960 + i * 480} 530) scale(1 0.8)`} />)}</g>
      <path d="M-960 529h3360v70H-960Z" fill={body(88)} />
      <g fill={body(74)}>
        <path className="wave" opacity="0.5" d={`M-960 540q120-9 240 0${"t240 0".repeat(13)}V600H-960Z`} />
        <path className="wave wave-back" opacity="0.45" d={`M-960 556q120 9 240 0${"t240 0".repeat(13)}V600H-960Z`} />
      </g>
      {/* The feet of the two towers */}
      <g fill={body(62)}>{[224, 1216].map((x) => <path key={x} d={`M${x - 15} ${DECK}h30l5 100h-40Z`} />)}</g>
      <path d={`M-960 ${DECK}h3360v13H-960Z`} fill={body(62)} />
      <path d={`M-960 ${DECK}h3360v3H-960Z`} fill="var(--accent)" />
      <path className="wave" opacity="0.35" fill={body(60)} d={`M-960 582q120-8 240 0${"t240 0".repeat(13)}V600H-960Z`} />
    </svg>
  );
}
