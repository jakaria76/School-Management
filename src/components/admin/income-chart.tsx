import { formatMonth, monthName, taka } from "@/lib/admin/data";
import { axisTicks, SHORT_MONTHS } from "@/lib/chart";

// Single-series bars: one colour, value on hover or focus, table underneath.
export function IncomeChart({ points }: { points: { month: string; amount: number }[] }) {
  const ticks = axisTicks(Math.max(...points.map((p) => p.amount)));
  const top = ticks[0];

  return (
    <div>
      <div className="relative h-60 pt-6 pl-16">
        <div className="relative h-full">
          {ticks.map((t) => (
            <div key={t} aria-hidden className={`absolute inset-x-0 border-t ${t === 0 ? "border-slate-400" : "border-slate-200"}`} style={{ bottom: `${(t / top) * 100}%` }}>
              <span className="absolute right-full mr-2 -translate-y-1/2 text-xs whitespace-nowrap text-muted">{taka(t)}</span>
            </div>
          ))}
          <div className="absolute inset-0 flex">
            {points.map((p, i) => (
              <div key={p.month} tabIndex={0} role="img" aria-label={`${formatMonth(p.month)}: ${taka(p.amount)}`} className="group relative flex flex-1 items-end justify-center rounded-md hover:bg-brand/5">
                <div className="bar relative w-6 rounded-t bg-brand group-hover:bg-brand-deep sm:w-8" style={{ height: `${(p.amount / top) * 100}%` }}>
                  <span aria-hidden className={`absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 rounded bg-white px-1.5 text-sm font-semibold whitespace-nowrap group-hover:visible group-focus:visible ${i === points.length - 1 ? "max-sm:invisible" : "invisible"}`}>
                    {taka(p.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden className="mt-2 flex pl-16">
        {points.map((p) => <span key={p.month} className="flex-1 text-center text-xs text-muted sm:text-sm"><span className="sm:hidden">{SHORT_MONTHS[Number(p.month.slice(5)) - 1]}</span><span className="max-sm:hidden">{monthName(p.month)}</span></span>)}
      </div>
      <details className="mt-4 text-sm">
        <summary className="inline-block cursor-pointer py-1 font-medium text-brand">তালিকা আকারে দেখুন</summary>
        <table className="mt-2 w-full max-w-xs">
          <thead className="sr-only"><tr><th>মাস</th><th>আয়</th></tr></thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.month} className="border-t border-line"><td className="py-1">{formatMonth(p.month)}</td><td className="text-right tabular-nums">{taka(p.amount)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
