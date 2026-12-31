"use client";

import { PageHead } from "@/components/admin/ui";
import { HifzRecord } from "@/components/panel/student-records";
import { useStudent } from "@/lib/panel/student";

export default function MyHifz() {
  const record = useStudent();
  const teacher = record.teacherOf(record.subjects[0]);
  return (
    <>
      <PageHead title="আমার হিফজ" text={teacher && `উস্তাদ: ${teacher.name}`} />
      <HifzRecord record={record} />
    </>
  );
}
