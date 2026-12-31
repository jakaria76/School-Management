"use client";

import { AlertsPage } from "@/components/panel/alerts";
import { useAdmin } from "@/lib/admin/store";

export default function NotificationsPage() {
  return <AlertsPage {...useAdmin().alertBox} />;
}
