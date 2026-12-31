import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/shell";
import { getT } from "@/lib/i18n/server";
import { AdminProvider } from "@/lib/admin/store";
import { company } from "@/lib/site";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT())("সুপার অ্যাডমিন"), robots: { index: false } });

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // Open to everyone while the site is a demo with made-up records (lib/site.ts).
  // Before real records are kept, a real session and role check must stand here.
  if (!company.demo) notFound();
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
