"use client";

import { useRouter } from "next/navigation";
import { InstitutionForm } from "@/components/admin/institution-form";
import { PageHead } from "@/components/admin/ui";
import { useAdmin } from "@/lib/admin/store";

export default function NewInstitution() {
  const router = useRouter();
  const { addInstitution } = useAdmin();
  return (
    <>
      <PageHead title="নতুন প্রতিষ্ঠান" text="লাল তারা দেওয়া ঘরগুলো পূরণ করতেই হবে। বাকিগুলো পরেও লেখা যাবে।" back={{ href: "/admin/institutions", label: "সব প্রতিষ্ঠান" }} />
      <InstitutionForm back="/admin/institutions" onSave={(input) => router.push(`/admin/institutions/${addInstitution(input)}`)} />
    </>
  );
}
