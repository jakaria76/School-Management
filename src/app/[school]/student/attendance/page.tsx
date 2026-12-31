"use client";

import { useState } from "react";
import { PageHead } from "@/components/admin/ui";
import { AttendanceRecord, MonthPicker } from "@/components/panel/student-records";
import { formatMonth, num } from "@/lib/admin/data";
import { THIS_MONTH } from "@/lib/panel/data";
import { attendanceRate } from "@/lib/panel/attendance";
import { useStudent } from "@/lib/panel/student";

export default function MyAttendance() {
  const record = useStudent();
  const [month, setMonth] = useState(THIS_MONTH);
  const rate = attendanceRate(record.daysIn(month));
  return (
    <>
      <PageHead title="উপস্থিতি" text={rate === null ? undefined : `${formatMonth(month)} মাসে ${num(rate)}% দিন উপস্থিত`}>
        <MonthPicker record={record} month={month} onMonth={setMonth} />
      </PageHead>
      <AttendanceRecord record={record} month={month} onMonth={setMonth} />
    </>
  );
}
