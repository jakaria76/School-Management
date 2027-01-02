import type { CSSProperties } from "react";

// The company's name is a bridge, so a cable-stayed one carries the panels.
// On load it builds itself: towers, then cables, then the deck. See "The company's own site" in globals.css.
const TOWERS = [224, 1216]; // behind the two phones on a large screen, rising above them
const TOP = 50;
const DECK = 480;
const REACH = [60, 110, 160, 210, 260, 310, 360];
const CABLES = TOWERS.flatMap((x, tower) => REACH.flatMap((r, i) => [-1, 1].map((side) => ({ i, side, tower, d: `M${x + side * r} ${DECK}L${x} ${TOP + 10 + i * 9}`, down: `M${x} ${TOP + 10 + i * 9}L${x + side * r} ${DECK}` }))));
const SPAN = `M${TOWERS[0]} ${TOP}Q720 ${TOP + 26} ${TOWERS[1]} ${TOP}`;
const delay = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties;

/** Water that drifts sideways. One wave is 480 wide, which is how far it moves before repeating. */
export function Waves({ className = "", fill }: { className?: string; fill: string }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden className={`overflow-visible ${className}`}>
      <path className="wave" d={`M-960 30q120-26 240 0${"t240 0".repeat(13)}V61H-960Z`} fill={fill} opacity="0.5" />
      <path className="wave wave-back" d={`M-960 40q120 22 240 0${"t240 0".repeat(13)}V61H-960Z`} fill={fill} />
    </svg>
  );
}

export function Bridge() {
  return (
    <svg viewBox="0 0 1440 592" aria-hidden className="absolute bottom-0 left-1/2 -z-10 h-[37rem] w-[90rem] max-w-none -translate-x-1/2 overflow-visible">
      <defs>
        <radialGradient id="dawn">
          <stop offset="0" stopColor="color-mix(in oklab, var(--brand) 55%, white)" stopOpacity="0.8" />
          <stop offset="0.45" stopColor="color-mix(in oklab, var(--brand) 65%, white)" stopOpacity="0.4" />
          <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="dawn" cx="720" cy={DECK} rx="1000" ry="470" fill="url(#dawn)" />
      <g fill="color-mix(in oklab, var(--brand) 88%, white)">
        <path className="wave" opacity="0.5" d={`M-960 535q120-22 240 0${"t240 0".repeat(13)}V592H-960Z`} />
        <path className="wave wave-back" opacity="0.6" d={`M-960 556q120 18 240 0${"t240 0".repeat(13)}V592H-960Z`} />
      </g>
      <g stroke="color-mix(in oklab, var(--brand) 45%, white)" strokeWidth="2">
        {CABLES.map(({ d, i }) => <path key={d} d={d} pathLength={1} className="cable" style={delay(0.5 + i * 0.07)} />)}
      </g>
      <g fill="color-mix(in oklab, var(--brand) 62%, white)">
        {TOWERS.map((x) => <path key={x} className="tower" d={`M${x - 7} ${TOP}h14l8 578h-30Z`} />)}
        <path className="deck" d={`M-960 ${DECK}h3360v13H-960Z`} />
      </g>
      <path className="deck" d={`M-960 ${DECK}h3360v3H-960Z`} fill="var(--accent)" />
      {/* What the teacher enters, on its way: up to the first tower, over to the head and on to the student. */}
      <g fill="none" stroke="var(--accent)" strokeLinecap="round">
        {CABLES.filter(({ i, side, tower }) => i % 3 === 0 && side === (tower ? 1 : -1)).map(({ d, down, i, tower }) => <path key={d} d={tower ? down : d} pathLength={1} strokeWidth="3" className="carry" style={delay(tower ? 4 + i * 0.15 : 1.6 + i * 0.15)} />)}
        <g className="max-sm:hidden">
          <path d={SPAN} pathLength={1} strokeWidth="1.5" opacity="0.55" className="cable" style={delay(1)} />
          <path d={SPAN} pathLength={1} strokeWidth="4" className="carry" style={delay(2.8)} />
        </g>
      </g>
      <g fill="var(--accent)" className="max-sm:hidden">{TOWERS.map((x) => <circle key={x} className="dawn" cx={x} cy={TOP} r="6" />)}</g>
    </svg>
  );
}
