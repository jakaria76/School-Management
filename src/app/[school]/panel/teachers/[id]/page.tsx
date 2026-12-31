import { TeacherDetails } from "@/components/panel/teacher-details";

export default async function TeacherPage({ params }: { params: Promise<{ id: string }> }) {
  return <TeacherDetails id={(await params).id} />;
}
