"use client";

import { useState } from "react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { formatDate, num, taka } from "@/lib/admin/data";
import { FUNDS, fundBalance, fundTotal, type Fund } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";

const funds = Object.keys(FUNDS) as Fund[];

export default function Funds() {
  const { madrasa, ledger, addFundEntry } = usePanel();
  const [kind, setKind] = useState<"in" | "out">("in");
  const [fund, setFund] = useState<Fund>("zakat");
  const [filter, setFilter] = useState("");
  const [saved, setSaved] = useState(false);
  if (!madrasa) return <Card><Empty>এই প্রতিষ্ঠানে দানের তহবিল নেই।</Empty></Card>;

  const balance = fundBalance(ledger, fund);
  const shown = ledger.filter((e) => !filter || e.fund === filter).slice(0, 30);
  return (
    <>
      <PageHead title="দান ও তহবিল" text="প্রতিটি তহবিলের হিসাব আলাদা। এক তহবিলের টাকা অন্য তহবিলে খরচ দেখানো যায় না।" />
      <ul className="mb-5 grid gap-4 md:grid-cols-3">
        {funds.map((f) => (
          <li key={f} className="rounded-md border border-line bg-white p-5">
            <h2 className="font-semibold">{FUNDS[f]}</h2>
            <p className="font-display text-3xl font-bold text-brand">{taka(fundBalance(ledger, f))}</p>
            <p className="text-sm text-muted">এক বছরে এসেছে {taka(fundTotal(ledger, "in", { fund: f }))}, খরচ {taka(fundTotal(ledger, "out", { fund: f }))}</p>
          </li>
        ))}
      </ul>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.5fr]">
        <Card title="নতুন হিসাব">
          <div className="mb-4 grid grid-cols-2 gap-2">
            {(["in", "out"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setSaved(false); }} className={`btn-sm ${kind === k ? "btn-brand" : "btn-line"}`}>{k === "in" ? "দান এসেছে" : "খরচ হয়েছে"}</button>
            ))}
          </div>
          <form
            onChange={() => setSaved(false)}
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              addFundEntry({ kind, fund, amount: Number(form.get("amount")), name: String(form.get("name")).trim() || "নাম প্রকাশে অনিচ্ছুক" });
              e.currentTarget.reset();
              setSaved(true);
            }}
          >
            <label className="block font-medium">
              তহবিল
              <select value={fund} onChange={(e) => setFund(e.target.value as Fund)} className="field">{funds.map((f) => <option key={f} value={f}>{FUNDS[f]}</option>)}</select>
            </label>
            {kind === "out" && <p className="mt-1 text-sm text-muted">এই তহবিলে আছে {taka(balance)}।{fund === "zakat" && " এই টাকা শুধু যাকাতের হকদার ছাত্রদের জন্য।"}</p>}
            <label className="mt-4 block font-medium">টাকা<input name="amount" type="number" required min={1} max={kind === "out" ? balance : undefined} step={1} className="field" /></label>
            <label className="mt-4 block font-medium">
              {kind === "in" ? "দাতার নাম (না চাইলে খালি রাখুন)" : "কী কাজে খরচ"}
              <input name="name" required={kind === "out"} maxLength={100} className="field" />
            </label>
            <button type="submit" className="btn-sm btn-brand mt-5">হিসাবে যোগ করুন</button>
            <p role="status" className="mt-2 min-h-6 text-sm font-medium text-green-800">{saved && "হিসাবে যোগ হয়েছে।"}</p>
          </form>
        </Card>
        <Card
          title="সাম্প্রতিক হিসাব"
          action={<select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="তহবিল" className="field mt-0 min-h-10 w-auto"><option value="">সব তহবিল</option>{funds.map((f) => <option key={f} value={f}>{FUNDS[f]}</option>)}</select>}
        >
          <div className="-m-5">
            <table className="data-table">
              <thead><tr><th>বিবরণ</th><th>তহবিল</th><th>তারিখ</th><th className="num">টাকা</th></tr></thead>
              <tbody>
                {shown.map((e) => (
                  <tr key={e.id}>
                    <td className="font-medium">{e.name}<span className="block text-sm font-normal text-muted">{e.kind === "in" ? "দান" : "খরচ"}</span></td>
                    <td data-label="তহবিল">{FUNDS[e.fund]}</td>
                    <td data-label="তারিখ">{formatDate(e.date)}</td>
                    <td data-label="টাকা" className={`num font-semibold whitespace-nowrap ${e.kind === "in" ? "text-green-800" : "text-red-800"}`}>{e.kind === "in" ? "+" : "−"} {taka(e.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-line px-5 py-3 text-sm text-muted">সবচেয়ে নতুন {num(shown.length)}টি দেখানো হচ্ছে।</p>
          </div>
        </Card>
      </div>
    </>
  );
}
