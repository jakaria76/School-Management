import { EditStudent } from "@/components/panel/student-form";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  return <EditStudent id={(await params).id} />;
}
