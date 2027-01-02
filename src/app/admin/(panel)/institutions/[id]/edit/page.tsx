"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { InstitutionForm } from "@/components/admin/institution-form";
import { Empty, PageHead } from "@/components/admin/ui";
import { useAdmin } from "@/lib/admin/store";

export default function EditInstitution() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const first = useSearchParams().get("step") ?? undefined;
  const { institution, updateInstitution } = useAdmin();
  const inst = institution(id);
  if (!inst) return <Empty>প্রতিষ্ঠানটি পাওয়া যায়নি।</Empty>;
  return (
    <>
      <PageHead title="তথ্য বদলান" text={inst.name} back={{ href: `/admin/institutions/${id}`, label: "ফিরে যান" }} />
      <InstitutionForm initial={inst} first={first} back={`/admin/institutions/${id}`} onSave={(input) => { updateInstitution(id, input); router.push(`/admin/institutions/${id}`); }} />
    </>
  );
}
