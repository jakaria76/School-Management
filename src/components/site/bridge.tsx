// The company's name is a bridge, so a cable-stayed one carries the panels.
const TOWERS = [224, 1216]; // behind the two phones on a large screen, rising above them
const TOP = 50;
const DECK = 480;
const REACH = [60, 110, 160, 210, 260, 310, 360];

export function Bridge() {
  return (
    <svg viewBox="0 0 1440 592" aria-hidden className="absolute bottom-0 left-1/2 -z-10 h-[37rem] w-[90rem] max-w-none -translate-x-1/2 overflow-visible">
      <path d={`M-960 535q120-22 240 0${"t240 0".repeat(13)}V592H-960Z`} fill="color-mix(in oklab, var(--brand) 88%, white)" opacity="0.5" />
      <g stroke="color-mix(in oklab, var(--brand) 45%, white)" strokeWidth="2">
        {TOWERS.flatMap((x) => REACH.flatMap((r, i) => [-1, 1].map((side) => <path key={`${x}${r}${side}`} d={`M${x} ${TOP + 10 + i * 9}L${x + side * r} ${DECK}`} />)))}
      </g>
      <g fill="color-mix(in oklab, var(--brand) 62%, white)">
        {TOWERS.map((x) => <path key={x} d={`M${x - 7} ${TOP}h14l8 578h-30Z`} />)}
        <path d={`M-960 ${DECK}h3360v13H-960Z`} />
      </g>
      <path d={`M-960 ${DECK}h3360v3H-960Z`} fill="var(--accent)" />
    </svg>
  );
}
