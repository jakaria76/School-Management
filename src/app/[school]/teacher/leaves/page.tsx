"use client";

import { Card, Empty, PageHead } from "@/components/admin/ui";
import { LeaveDesk, LeaveHistory, LeaveText } from "@/components/panel/leave-form";
import { DecisionBadge } from "@/components/panel/parts";
import { num } from "@/lib/admin/data";
import { usePanel } from "@/lib/panel/store";

export default function MyLeaves() {
  const { school, leaves, me, applyLeave, groups, studentLeaves } = usePanel();
  const mine = leaves.filter((l) => l.teacherId === me.id);
  const pupils = groups.flatMap((g) => g.students);
  const asked = studentLeaves.flatMap((l) => {
    const student = pupils.find((s) => s.id === l.studentId);
    return student ? [{ ...l, student }] : [];
  });
  const by = { who: "teacher", person: me } as const;
  return (
    <div className="dash">
      <div className="space-y-5 print:hidden">
        <PageHead title="ছুটির আবেদন" text={`ফরম পূরণ করলে আবেদনপত্র নিজে লেখা হবে। আবেদন ${school.terms.headOf} কাছে যাবে।`} />
        <LeaveDesk key={me.id} by={by} sent={mine} onSend={applyLeave} />
      </div>
      <div className="mt-5"><LeaveHistory by={by} leaves={mine} title="আমার আবেদন" /></div>
      <Card title="আমার শিক্ষার্থীদের ছুটি" className="mt-5 print:hidden">
        <p className="-mt-1 mb-4 text-muted">এগুলোর সিদ্ধান্ত {school.terms.head} দেন।</p>
        {asked.length === 0 ? <Empty>কোনো আবেদন নেই।</Empty> : (
          <ul className="-mb-4 divide-y divide-line border-t border-line">
            {asked.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
                <span className="basis-56 leading-snug"><span className="block font-semibold">{l.student.name}</span><span className="text-sm text-muted">{l.student.className} ({l.student.section}), রোল {num(l.student.roll)}</span></span>
                <LeaveText leave={l} />
                <span className="flex"><DecisionBadge status={l.status} /></span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
