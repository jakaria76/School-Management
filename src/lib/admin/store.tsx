"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { adminAlerts } from "@/lib/panel/alerts";
import { billFor, demoData, nextMonth, planFeatures, THIS_MONTH, TODAY, type AdminCampus, type AdminData, type Institution, type Notice, type Payment, type Plan } from "./data";

// Demo storage: changes live in this browser only. Each action below becomes a
// server action with its own permission check once the database exists.
export const ADMIN_KEY = "admin-demo-v1";

export type InstitutionInput = Pick<Institution, "slug" | "name" | "type" | "address" | "phone" | "headName" | "headPhone" | "planId" | "info" | "site">;

export type CampusInput = Pick<AdminCampus, "name" | "address" | "headName" | "headPhone" | "headGender">;

// Data saved by earlier versions: give each institution its branch list, use the
// word "ব্রাঞ্চ", and put the heads back where the owner panel had replaced them.
const FORMER_OWNERS = ["কামাল উদ্দিন", "সেলিনা হক", "আলহাজ্ব নুরুল আমিন"];
type Saved = Omit<AdminData, "institutions"> & { institutions: (Omit<Institution, "campuses"> & { campuses?: AdminCampus[]; students?: number; teachers?: number })[] };
const withCampuses = (saved: Saved): AdminData => ({
  ...saved,
  institutions: saved.institutions.map((i) => ({
    ...i,
    headName: FORMER_OWNERS.includes(i.headName) ? (demoData.institutions.find((d) => d.id === i.id)?.headName ?? i.headName) : i.headName,
    info: i.info ?? demoData.institutions.find((d) => d.id === i.id)?.info,
    campuses: i.campuses?.map((c) => ({ ...c, name: c.name.replace("ক্যাম্পাস", "ব্রাঞ্চ") })) ?? demoData.institutions.find((d) => d.id === i.id)?.campuses ?? [
      { id: "main", name: "মূল ব্রাঞ্চ", address: i.address, headName: i.headName, headPhone: i.headPhone, students: i.students ?? 0, teachers: i.teachers ?? 0, from: i.joined.slice(0, 7), until: null },
    ],
  })),
});

export function readAdmin(): AdminData {
  try {
    const saved = localStorage.getItem(ADMIN_KEY);
    if (saved) return withCampuses(JSON.parse(saved));
  } catch {
    // Storage blocked or unreadable: carry on with the demo records.
  }
  return demoData;
}
export function writeAdmin(data: AdminData) {
  try {
    localStorage.setItem(ADMIN_KEY, JSON.stringify(data));
  } catch {
    // Changes still work until the page is closed.
  }
}
const genderOf = (input: InstitutionInput): AdminCampus["headGender"] => (input.info?.headGender === "মহিলা" ? "female" : "male");
export const newCampus = (input: CampusInput): AdminCampus => ({ ...input, id: crypto.randomUUID(), students: 0, teachers: 0, from: THIS_MONTH, until: null });

function useAdminStore() {
  const [data, setData] = useState<AdminData>(demoData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setData(readAdmin());
    setReady(true);
    // A school may open a branch in another tab; without this, the next save here would undo it.
    const sync = (e: StorageEvent) => e.key === ADMIN_KEY && setData(readAdmin());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (ready) writeAdmin(data);
  }, [data, ready]);

  const newId = () => crypto.randomUUID();
  const patch = (id: string, change: Partial<Institution>) =>
    setData((d) => ({ ...d, institutions: d.institutions.map((i) => (i.id === id ? { ...i, ...change } : i)) }));

  const setCampuses = (id: string, change: (list: AdminCampus[]) => AdminCampus[]) =>
    setData((d) => ({ ...d, institutions: d.institutions.map((i) => (i.id === id ? { ...i, campuses: change(i.campuses) } : i)) }));

  const alerts = useMemo(() => (ready ? adminAlerts(data) : []), [data, ready]);

  return {
    ...data,
    ready,
    alertBox: { alerts, read: data.read ?? [], home: "/admin", markRead: (ids: string[]) => setData((d) => ({ ...d, read: [...new Set([...(d.read ?? []), ...ids])] })) },
    planOf: (i: Institution) => data.plans.find((p) => p.id === i.planId)!,
    institution: (id: string) => data.institutions.find((i) => i.id === id),
    patch,
    addInstitution(input: InstitutionInput) {
      const id = newId();
      const features = planFeatures(data.plans.find((p) => p.id === input.planId)!, input.type);
      const created: Institution = { ...input, id, features, status: "trial", joined: TODAY, paidUntil: null, campuses: [{ id: "main", name: "মূল ব্রাঞ্চ", address: input.address, headName: input.headName, headPhone: input.headPhone, headGender: genderOf(input), students: 0, teachers: 0, from: THIS_MONTH, until: null }] };
      setData((d) => ({ ...d, institutions: [created, ...d.institutions] }));
      return id;
    },
    // With a single campus, the institution's details are that campus's details.
    updateInstitution(id: string, input: InstitutionInput) {
      patch(id, input);
      setCampuses(id, (list) => (list.length > 1 ? list : [{ ...list[0], address: input.address, headName: input.headName, headPhone: input.headPhone, headGender: genderOf(input) }]));
    },
    addCampus: (id: string, input: CampusInput) => setCampuses(id, (list) => [...list, newCampus(input)]),
    updateCampus: (id: string, campusId: string, input: CampusInput) => setCampuses(id, (list) => list.map((c) => (c.id === campusId ? { ...c, ...input } : c))),
    // A closed campus is billed up to this month. One campus always stays open.
    setCampusClosed: (id: string, campusId: string, closed: boolean) =>
      setCampuses(id, (list) => (closed && list.filter((c) => !c.until).length < 2 ? list : list.map((c) => (c.id === campusId ? { ...c, until: closed ? THIS_MONTH : null } : c)))),
    changePlan(id: string, planId: string) {
      const type = data.institutions.find((i) => i.id === id)!.type;
      patch(id, { planId, features: planFeatures(data.plans.find((p) => p.id === planId)!, type) });
    },
    // Paying for a trial starts the subscription. It never lifts a suspension.
    recordPayment(inst: Institution, { method, date, ref }: Pick<Payment, "method" | "date" | "ref">) {
      const month = nextMonth(inst);
      const amount = billFor(inst, month, data.plans.find((p) => p.id === inst.planId)!.price);
      setData((d) => ({
        ...d,
        payments: [{ id: newId(), institutionId: inst.id, month, amount, date, method, ref }, ...d.payments].sort((a, b) => b.date.localeCompare(a.date)),
        institutions: d.institutions.map((i) =>
          i.id === inst.id ? { ...i, paidUntil: month, status: i.status === "trial" ? "active" : i.status } : i,
        ),
      }));
    },
    // Trials go back to being trials; everyone else becomes active.
    setSuspended(inst: Institution, suspended: boolean) {
      patch(inst.id, { status: suspended ? "suspended" : inst.paidUntil ? "active" : "trial" });
    },
    savePlan(plan: Plan) {
      setData((d) => ({ ...d, plans: d.plans.map((p) => (p.id === plan.id ? plan : p)) }));
    },
    addNotice(notice: Omit<Notice, "id" | "date">) {
      setData((d) => ({ ...d, notices: [{ ...notice, id: newId(), date: TODAY }, ...d.notices] }));
    },
    replyTicket(id: string, text: string) {
      setData((d) => ({ ...d, tickets: d.tickets.map((t) => (t.id === id ? { ...t, replies: [...t.replies, { date: TODAY, text }] } : t)) }));
    },
    setResolved(id: string, resolved: boolean) {
      setData((d) => ({ ...d, tickets: d.tickets.map((t) => (t.id === id ? { ...t, resolved } : t)) }));
    },
    reset: () => setData(demoData),
  };
}

const Context = createContext<ReturnType<typeof useAdminStore> | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  return <Context value={useAdminStore()}>{children}</Context>;
}

export function useAdmin() {
  const store = useContext(Context);
  if (!store) throw new Error("useAdmin needs AdminProvider");
  return store;
}
