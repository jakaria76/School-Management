"use client";

import { PageHead } from "@/components/admin/ui";
import { StudentTests } from "@/components/panel/student-tests";
import { useStudent } from "@/lib/panel/student";

export default function MyTests() {
  const record = useStudent();
  return <div className="dash"><PageHead title="ক্লাস টেস্ট" /><StudentTests key={record.s.id} record={record} /></div>;
}
