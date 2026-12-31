"use client";

import { Suspense } from "react";
import { PageHead } from "@/components/admin/ui";
import { ClosedCard } from "@/components/panel/attendance-parts";
import { GroupTabs, NoClass, useGroup } from "@/components/panel/group-tabs";
import { MarkSheet } from "@/components/panel/mark-sheet";
import { formatDate, num } from "@/lib/admin/data";
import { onLeave } from "@/lib/panel/attendance";
import { TODAY, type Group } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";

function Sheet({ group }: { group: Group }) {
  const { isTaken, saveAttendance, studentLeaves } = usePanel();
  // A student added after it was sent still has to be marked.
  const taken = isTaken(group.key) && group.students.every((s) => s.today !== null);
  return (
    <MarkSheet
      taken={taken}
      onSave={(marks) => saveAttendance(group.key, marks)}
      people={group.students.map((s) => {
        const leave = onLeave(studentLeaves.filter((l) => l.studentId === s.id), TODAY);
        return { id: s.id, name: s.name, note: leave ? "ছুটি অনুমোদিত আছে" : undefined, sign: <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/12 font-semibold text-brand">{num(s.roll)}</span>, status: s.today ?? (leave ? "leave" : "present") };
      })}
    />
  );
}

function Page() {
  const { groups, closedToday } = usePanel();
  const group = useGroup(groups);
  if (!group) return <NoClass title="হাজিরা" />;
  return (
    <>
      <PageHead title="হাজিরা" text={`${group.label}, ${formatDate(TODAY)}`} />
      {closedToday ? <ClosedCard day={closedToday} /> : <><GroupTabs groups={groups} current={group.key} />
      <Sheet key={group.key} group={group} /></>}
    </>
  );
}
export default function AttendancePage() {
  return <Suspense><Page /></Suspense>;
}
