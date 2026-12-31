import type { CSSProperties } from "react";
import { formatMonth, num, taka } from "@/lib/admin/data";
import { axisTicks, SHORT_MONTHS } from "@/lib/chart";

// ink: colour of the figure written on a bar
export type Series = { name: string; color: string; ink?: string; values: number[] };

const compact = (n: number) => (n === 0 ? "৳০" : n >= 100000 ? `৳${num(n / 100000)} লাখ` : `৳${num(n / 1000)} হা.`);

export function Legend({ items, className = "" }: { items: { name: string; color: string; value?: string }[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-1 text-sm ${className}`}>
      {items.map((i) => <li key={i.name} className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-sm" style={{ background: i.color }} />{i.name}{i.value && <strong className="font-semibold">{i.value}</strong>}</li>)}
    </ul>
  );
}

/** Money by month on one axis: parts of a whole as stacked bars, or separate series as steps. */
export function MonthChart({ kind, months, series }: { kind: "stack" | "steps"; months: string[]; series: Series[] }) {
  const highest = kind === "stack" ? Math.max(...months.map((_, i) => series.reduce((sum, s) => sum + s.values[i], 0))) : Math.max(...series.flatMap((s) => s.values));
  const ticks = axisTicks(highest);
  const unit = highest >= 100000 ? 100000 : 1000;
  const top = ticks[0];
  const x = (i: number) => (i / months.length) * 100;
  const steps = (values: number[]) => values.map((v, i) => `${i ? "L" : "M"}${x(i)},${100 - (v / top) * 100}H${x(i + 1)}`).join("");
  const last = months.length - 1;

  return (
    <div>
      <Legend className="justify-center" items={series.map((s) => ({ ...s, value: taka(s.values.reduce((a, b) => a + b, 0)) }))} />
      <div className="mt-5 pl-16">
        <div className="relative h-64">
          {ticks.map((t) => (
            <div key={t} aria-hidden className={`absolute inset-x-0 border-t ${t === 0 ? "border-slate-400" : "border-slate-200"}`} style={{ bottom: `${(t / top) * 100}%` }}>
              <span className="absolute right-full mr-2 -translate-y-1/2 text-xs whitespace-nowrap text-muted">{compact(t)}</span>
            </div>
          ))}
          {kind === "steps" && (
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              {series.map((s) => (
                <g key={s.name}>
                  <linearGradient id={`fade${s.color.slice(1)}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={s.color} stopOpacity="0.28" /><stop offset="1" stopColor={s.color} stopOpacity="0.02" /></linearGradient>
                  <path d={`${steps(s.values)}V100H0Z`} fill={`url(#fade${s.color.slice(1)})`} />
                  <path d={steps(s.values)} fill="none" stroke={s.color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </g>
              ))}
            </svg>
          )}
          <div className="absolute inset-0 flex">
            {months.map((m, i) => (
              <div key={m} tabIndex={0} role="img" aria-label={`${formatMonth(m)}: ${series.map((s) => `${s.name} ${taka(s.values[i])}`).join(", ")}`} className="group relative flex flex-1 flex-col-reverse items-center gap-0.5 rounded-md hover:bg-slate-500/8">
                {kind === "stack" && series.map((s) => s.values[i] > 0 && (
                  <span key={s.name} className="grid w-3/5 max-w-11 place-items-center overflow-hidden text-xs font-semibold last-of-type:rounded-t" style={{ height: `${(s.values[i] / top) * 100}%`, background: s.color, color: s.ink }}>
                    {s.values[i] / top > 0.08 && <span className="max-sm:hidden">{num(Math.round((s.values[i] / unit) * 10) / 10)}</span>}
                  </span>
                ))}
                <span aria-hidden className={`hidden rounded-md border border-line bg-white px-3 py-2 text-sm whitespace-nowrap shadow-lg group-hover:block group-focus:block max-sm:fixed max-sm:inset-x-4 max-sm:bottom-4 max-sm:z-40 sm:absolute sm:bottom-full sm:z-20 sm:mb-1 ${i < 4 ? "sm:left-0" : i > last - 4 ? "sm:right-0" : "sm:left-1/2 sm:-translate-x-1/2"}`}>
                  <span className="block font-semibold">{formatMonth(m)}</span>
                  {series.map((s) => (
                    <span key={s.name} className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: s.color }} />{s.name}</span>
                      <span className="font-semibold">{taka(s.values[i])}</span>
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden className="mt-2 flex">
          {months.map((m, i) => <span key={m} className={`min-w-0 flex-1 text-center text-xs whitespace-nowrap text-muted ${i % 2 ? "max-sm:invisible" : ""}`}>{SHORT_MONTHS[Number(m.slice(5)) - 1]}</span>)}
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="inline-block cursor-pointer py-1 font-medium text-brand">তালিকা আকারে দেখুন</summary>
        <table className="mt-2 w-full">
          <thead><tr className="text-left"><th className="py-1">মাস</th>{series.map((s) => <th key={s.name} className="text-right">{s.name}</th>)}</tr></thead>
          <tbody>
            {months.map((m, i) => (
              <tr key={m} className="border-t border-line"><td className="py-1">{formatMonth(m)}</td>{series.map((s) => <td key={s.name} className="text-right tabular-nums">{taka(s.values[i])}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/** side: the figures stand beside the ring where there is room. */
export function Donut({ parts, total, label, size = "size-48", side = false }: { size?: string; side?: boolean; parts: { name: string; color: string; value: number }[]; total: number; label: string }) {
  const r = 40;
  const around = 2 * Math.PI * r;
  let start = 0;
  return (
    <div className={`flex flex-col items-center gap-6 ${side ? "sm:flex-row-reverse sm:justify-around" : ""}`}>
      <div className={`relative shrink-0 ${size}`}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
          {parts.map((p) => {
            const length = (p.value / Math.max(total, 1)) * around;
            const offset = start;
            start += length;
            return <circle key={p.name} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="15" strokeDasharray={`${Math.max(length - 1, 0)} ${around}`} strokeDashoffset={-offset} />;
          })}
        </svg>
        <p className="absolute inset-0 grid place-content-center text-center">
          <span className="font-display text-3xl leading-tight font-bold">{num(total)}</span>
          <span className="text-sm text-muted">{label}</span>
        </p>
      </div>
      <ul className={`flex w-full flex-wrap justify-around gap-x-6 gap-y-3 ${side ? "sm:w-auto sm:flex-col" : ""}`}>
        {parts.map((p) => (
          <li key={p.name}>
            <span className="flex items-center gap-2 text-sm text-muted"><span aria-hidden className="size-3 rounded-sm" style={{ background: p.color }} />{p.name}</span>
            <span className="block text-lg font-semibold">{num(p.value)} <span className="text-sm font-normal text-muted">({num(Math.round((p.value / Math.max(total, 1)) * 100))}%)</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Shares of one whole as overlapping circles, sized by area. Takes up to three parts. */
export function Bubbles({ parts }: { parts: { name: string; color: string; value: number }[] }) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const sorted = parts.filter((p) => p.value > 0).sort((a, b) => b.value - a.value);
  const placed: { name: string; color: string; value: number; r: number; x: number; y: number }[] = [];
  for (const p of sorted) {
    const r = 68 * Math.sqrt(p.value / sorted[0].value);
    const [a, b] = placed;
    if (!a) placed.push({ ...p, r, x: 0, y: 0 });
    else if (!b) placed.push({ ...p, r, x: Math.cos(0.45) * (a.r + r) * 0.94, y: -Math.sin(0.45) * (a.r + r) * 0.94 });
    else {
      // In the notch below the first two, just overlapping both.
      const da = a.r + r * 0.75;
      const db = b.r + r * 0.75;
      const d = Math.hypot(b.x, b.y);
      const along = (da * da - db * db + d * d) / (2 * d);
      const out = Math.sqrt(Math.max(da * da - along * along, 0));
      placed.push({ ...p, r, x: (along * b.x - out * b.y) / d, y: (along * b.y + out * b.x) / d });
    }
  }
  const edge = (side: (c: (typeof placed)[number]) => number) => placed.map(side);
  const left = Math.min(...edge((c) => c.x - c.r)) - 3;
  const up = Math.min(...edge((c) => c.y - c.r)) - 3;
  const width = Math.max(...edge((c) => c.x + c.r)) + 3 - left;
  const height = Math.max(...edge((c) => c.y + c.r)) + 3 - up;
  const share = (n: number) => `${num(Math.round((n / total) * 100))}%`;
  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <svg viewBox={`${left} ${up} ${width} ${height}`} className="mx-auto min-h-52 w-full flex-1 basis-52" aria-hidden="true">
        {placed.map((c) => (
          <g key={c.name}>
            <radialGradient id={`bubble${c.color.slice(1)}`}><stop stopColor={`color-mix(in oklab, ${c.color} 86%, white)`} /><stop offset="1" stopColor={c.color} /></radialGradient>
            <circle cx={c.x} cy={c.y} r={c.r} fill={`url(#bubble${c.color.slice(1)})`} stroke="white" strokeWidth="2.5" />
            {c.r > 15 && <text x={c.x} y={c.y} dy="0.36em" textAnchor="middle" fill="white" fontWeight="700" fontSize={Math.max(11, Math.min(c.r * 0.38, 24))}>{share(c.value)}</text>}
          </g>
        ))}
      </svg>
      <ul className="flex flex-wrap justify-around gap-x-6 gap-y-3">
        {parts.map((p) => (
          <li key={p.name}>
            <span className="flex items-center gap-2 text-sm text-muted"><span aria-hidden className="size-3 rounded-full" style={{ background: p.color }} />{p.name}</span>
            <span className="block text-lg font-semibold">{num(p.value)} <span className="text-sm font-normal text-muted">({share(p.value)})</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MarkRing({ value, color = "var(--brand)" }: { value: number; color?: string }) {
  return (
    <span className="grid size-13 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${color} ${value}%, color-mix(in oklab, ${color} 18%, white) 0)` } as CSSProperties}>
      <span className="grid size-10 place-items-center rounded-full bg-white text-sm font-semibold">{num(Math.round(value))}</span>
    </span>
  );
}
