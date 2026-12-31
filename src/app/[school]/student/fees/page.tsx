"use client";

import { Phone } from "lucide-react";
import { Card, PageHead } from "@/components/admin/ui";
import { FeeMonths } from "@/components/panel/student-records";
import { num, taka } from "@/lib/admin/data";
import { YEAR } from "@/lib/panel/data";
import { useStudent } from "@/lib/panel/student";

export default function MyFees() {
  const { s, school } = useStudent();
  if (s.lillah)
    return (
      <>
        <PageHead title="ফি" />
        <Card title="লিল্লাহ বোর্ডিং"><p className="text-lg">এই শিক্ষার্থীর থাকা, খাওয়া ও পড়ার খরচ {school.terms.place} বহন করে। কোনো ফি দিতে হবে না।</p></Card>
      </>
    );
  const months = YEAR.filter((m) => m >= s.joined);
  const owed = s.fee * s.due;
  return (
    <>
      <PageHead title="ফি" text={`মাসিক ফি ${taka(s.fee)}${s.residential ? ", থাকা ও খাওয়াসহ" : ""}`} />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.6fr]">
        <Card title="এখন বাকি">
          <p className={`font-display text-4xl font-bold ${owed ? "text-red-800" : "text-green-900"}`}>{taka(owed)}</p>
          <p className="mt-1 text-muted">{owed ? `${num(s.due)} মাসের ফি` : "সব মাসের ফি পরিশোধ আছে।"}</p>
          {owed > 0 && (
            <>
              <p className="mt-5">ফি {school.terms.of} অফিসে জমা দিন। জমা হলে এখানে হিসাব বদলে যাবে।</p>
              <a href={`tel:${school.contact.phoneHref}`} className="btn-sm btn-brand mt-4"><Phone size={17} aria-hidden /> অফিসে ফোন করুন</a>
            </>
          )}
          <p className="mt-5 border-t border-line pt-4 text-muted">{num(months.length)} মাসে দেওয়া হয়েছে <strong className="text-ink">{taka(s.fee * (months.length - s.due))}</strong></p>
        </Card>
        <FeeMonths s={s} />
      </div>
    </>
  );
}
