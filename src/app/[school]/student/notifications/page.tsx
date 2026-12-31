"use client";

import { AlertsPage } from "@/components/panel/alerts";
import { useAlerts } from "@/lib/panel/use-alerts";

export default function NotificationsPage() {
  return <AlertsPage {...useAlerts("student")} />;
}
