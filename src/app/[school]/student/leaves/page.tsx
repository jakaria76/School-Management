"use client";

import { PageHead } from "@/components/admin/ui";
import { LeaveDesk, LeaveHistory } from "@/components/panel/leave-form";
import { useStudent } from "@/lib/panel/student";

export default function AskLeave() {
  const { s, school, leaves, askLeave } = useStudent();
  const by = { who: "student", person: s } as const;
  return (
    <div className="dash">
      <div className="space-y-5 print:hidden">
        <PageHead title="ছুটির আবেদন" text={`ফরম পূরণ করলে আবেদনপত্র নিজে লেখা হবে। আবেদন ${school.terms.headOf} কাছে যাবে।`} />
        <LeaveDesk key={s.id} by={by} sent={leaves} onSend={askLeave} />
      </div>
      <div className="mt-5"><LeaveHistory by={by} leaves={leaves} title="আগের আবেদন" /></div>
    </div>
  );
}
