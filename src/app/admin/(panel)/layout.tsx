import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/shell";
import { Gate } from "@/components/login/gate";
import { getT } from "@/lib/i18n/server";
import { AdminProvider } from "@/lib/admin/store";
import { company } from "@/lib/site";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT())("সুপার অ্যাডমিন"), robots: { index: false } });

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // The login is real, but the records are still made up and kept in the browser.
  if (!company.demo) notFound();
  return (
    <Gate place="admin" role="admin">
      <AdminProvider>
        <AdminShell>{children}</AdminShell>
      </AdminProvider>
    </Gate>
  );
}
