import { StudentDetails } from "@/components/panel/student-details";

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  return <StudentDetails id={(await params).id} />;
}
