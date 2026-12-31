import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/shell";
import { getT } from "@/lib/i18n/server";
import { AdminProvider } from "@/lib/admin/store";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT())("সুপার অ্যাডমিন"), robots: { index: false } });

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // There is no login yet, so the panel exists only on the developer's machine.
  // Replace this with a real session and role check before going live.
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
