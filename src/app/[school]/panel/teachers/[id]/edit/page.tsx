import { EditTeacher } from "@/components/panel/teacher-form";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  return <EditTeacher id={(await params).id} />;
}
