"use client";

import Link from "next/link";
import { BedDouble, Bell, GraduationCap, HandCoins, Layers, Plus, TrendingDown, TrendingUp, UserCheck, Users, Wallet } from "lucide-react";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { Calendar } from "@/components/panel/calendar";
import { Bubbles, Donut, MarkRing, MonthChart } from "@/components/panel/charts";
import { DecisionButtons, Round } from "@/components/panel/parts";
import { StudentAvatar } from "@/components/student-avatar";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { formatDate, monthName, num, taka, type InstitutionType } from "@/lib/admin/data";
import { classLabel, feesBilled, feesCollected, FUNDS, fundBalance, fundTotal, HIFZ_PAGES, hifzPosition, isGraded, paras, resultLabel, tally, THIS_MONTH, TODAY, todayLabel, totalDue, YEAR, type Fund } from "@/lib/panel/data";
import { leaveRequests } from "@/lib/panel/leave";
import { usePanel } from "@/lib/panel/store";

const ORANGE = "#f47230";
const PURPLE = "#8b5cf6";
const INK = "#17202e";
// Chart colours, checked to stay apart for colour-blind readers. The first follows the institution.
const MAIN: Partial<Record<InstitutionType, { color: string; ink: string }>> = { kindergarten: { color: "#0f9f8c", ink: INK }, madrasa: { color: "#00a884", ink: INK } };
const BLUE = { color: "#257de0", ink: "white" };

/** Where the year's newcomers went. Many classes are drawn as a few levels. */
function levelsOf(classes: string[], type: InstitutionType) {
  if (type === "kindergarten") return classes.map((c) => ({ name: c, classes: [c] }));
  if (type === "madrasa") {
    const graded = classes.filter(isGraded);
    return [...classes.filter((c) => !isGraded(c)).map((c) => ({ name: c, classes: [c] })), ...(graded.length ? [{ name: `${graded[0]} থেকে ${graded[graded.length - 1]}`, classes: graded }] : [])];
  }
  const middle = classes.filter((c) => ["ষষ্ঠ", "সপ্তম", "অষ্টম"].includes(c));
  const high = classes.filter((c) => ["নবম", "দশম"].includes(c));
  // Classes the head added after these come under a name of their own.
  const last = Math.max(...[...middle, ...high].map((c) => classes.indexOf(c)), -1);
  const later = last < 0 ? [] : classes.filter((c, i) => i > last);
  const primary = classes.filter((c) => ![...middle, ...high, ...later].includes(c));
  return [{ name: "প্রাথমিক", classes: primary }, { name: "ষষ্ঠ থেকে অষ্টম", classes: middle }, { name: "নবম ও দশম", classes: high }, { name: "পরের শ্রেণি", classes: later }].filter((l) => l.classes.length);
}

export default function PanelDashboard() {
  const { school, home, students, teachers, leaves, studentLeaves, results, notices, events, classes, expenses, decideLeave, decideResult, madrasa, week, hifzEntries, ledger, opened, campus, type, small, sections: allSections } = usePanel();
  const main = MAIN[type] ?? BLUE;
  const COLORS = [main.color, ORANGE, PURPLE, "#0ea5e9"];
  const today = tally(students);
  const here = students.filter((s) => s.today === "present" || s.today === "late").length;
  const taken = students.filter((s) => s.today !== null).length;
  const owing = students.filter((s) => s.due > 0);
  const billed = feesBilled(students, THIS_MONTH);
  const collected = YEAR.map((m) => feesCollected(students, m));
  const collectedNow = collected[collected.length - 1];
  const sections = allSections.length;
  const awayTeachers = teachers.filter((t) => t.today === "leave" || t.today === "absent");
  const teachersMarked = teachers.filter((t) => t.today).length;
  const pendingLeaves = leaveRequests({ leaves, studentLeaves, teachers, students }).filter((l) => l.status === "pending");
  const pendingResults = results.filter((r) => r.status === "pending");
  const income = collected.map((v, i) => v + fundTotal(ledger, "in", { month: YEAR[i] }));
  const spending = expenses.map((v, i) => v + fundTotal(ledger, "out", { month: YEAR[i] }));
  const hifz = students.filter((s) => s.hifz !== null).sort((a, b) => b.hifz! - a.hifz!);
  const residents = students.filter((s) => s.residential);
  // Kindergartens give no marks, so they have no top students.
  const best = students.filter((s) => !small && isGraded(s.className) && s.marks !== null).sort((a, b) => b.marks! - a.marks!).slice(0, 5);
  const girls = students.filter((s) => s.gender === "female").length;
  const newcomers = students.filter((s) => s.joined > YEAR[0]);
  const joined = levelsOf(classes, type).map((l, i) => ({ name: l.name, color: COLORS[i], value: newcomers.filter((s) => l.classes.includes(s.className)).length }));
  const joinedTotal = newcomers.length;
  const joinedNow = students.filter((s) => s.joined === THIS_MONTH).length;
  const byClass = classes
    .map((name) => students.filter((s) => s.className === name && s.today !== null))
    .filter((mates) => mates.length > 0)
    .map((mates) => ({ name: mates[0].className, taken: mates.length, here: mates.filter((s) => s.today === "present" || s.today === "late").length }))
    .slice(0, 5);
  const collectedBefore = collected[collected.length - 2];
  const change = collectedBefore ? Math.round((collectedNow / collectedBefore - 1) * 100) : 0;
  const percent = (n: number, of: number) => `${num(Math.round((n / Math.max(of, 1)) * 100))}%`;
  const more = (to: string, label = "সব দেখুন") => <Link href={home + to} className="py-2 text-sm font-medium text-brand hover:underline">{label}</Link>;

  type Stat = { icon: typeof Users; color: string; label: string; value: string; note: string; to: string; trend?: { up: boolean; text: string } };
  const stats: Stat[] = [
    { icon: GraduationCap, color: "#d9541e", label: "মোট শিক্ষার্থী", value: num(students.length), trend: joinedNow ? { up: true, text: `+${num(joinedNow)}` } : undefined, note: joinedNow ? "এ মাসে ভর্তি" : `${num(classes.length)}টি শ্রেণিতে`, to: "/students" },
    { icon: Users, color: "#1d63c4", label: "মোট শিক্ষক", value: num(teachers.length), note: teachersMarked ? `আজ আছেন ${num(teachersMarked - awayTeachers.length)} জন` : "আজকের হাজিরা নেওয়া হয়নি", to: "/teachers" },
    madrasa
      ? { icon: BedDouble, color: "#6a4ce2", label: "আবাসিক ছাত্র-ছাত্রী", value: num(residents.length), note: `লিল্লাহ বোর্ডিংয়ে ${num(residents.filter((s) => s.lillah).length)} জন`, to: "/students" }
      : { icon: Layers, color: "#6a4ce2", label: "মোট শাখা", value: num(sections), note: `গড়ে ${num(Math.round(students.length / Math.max(sections, 1)))} জন করে`, to: "/classes/sections" },
    { icon: UserCheck, color: "#007a63", label: "আজ উপস্থিত", value: taken ? percent(here, taken) : "-", note: taken ? `${num(here)} জন শিক্ষার্থী` : "হাজিরা নেওয়া হয়নি", to: "/attendance" },
    { icon: HandCoins, color: "#00791a", label: `${monthName(THIS_MONTH)} মাসের ফি আদায়`, value: taka(collectedNow), trend: change ? { up: change > 0, text: `${num(Math.abs(change))}%` } : undefined, note: change ? "আগের মাসের চেয়ে" : `${taka(billed)} এর মধ্যে ${percent(collectedNow, billed)}`, to: "/fees" },
    { icon: Wallet, color: "#0b7fb8", label: "মোট বাকি ফি", value: taka(totalDue(students)), note: `${num(owing.length)} জনের কাছে`, to: "/fees" },
  ];

  return (
    <div className="dash">
      <PageHead title="ড্যাশবোর্ড" text={`${school.name}, ${formatDate(TODAY)}`}>
        <Link href={`${home}/notices`} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> নতুন নোটিশ</Link>
      </PageHead>

      {opened && (students.length === 0 || teachers.length < 2) && (
        <Card title={`${campus.name} চালু হয়েছে`} className="mb-5">
          <p>{teachers.length < 2 && students.length === 0 ? "শুরু করতে শিক্ষক ও শিক্ষার্থী যোগ করুন।" : teachers.length < 2 ? "এখন শিক্ষক যোগ করুন, তাহলে তাঁরা হাজিরা ও নম্বর দিতে পারবেন।" : "এখন শিক্ষার্থী যোগ করুন, তাহলে হাজিরা, ফি ও ফলের হিসাব এখানে দেখা যাবে।"}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {teachers.length < 2 && <Link href={`${home}/teachers`} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> শিক্ষক যোগ করুন</Link>}
            {students.length === 0 && <Link href={`${home}/students/new`} className="btn-sm btn-brand"><Plus size={18} aria-hidden /> শিক্ষার্থী যোগ করুন</Link>}
          </div>
        </Card>
      )}

      {students.length > 0 && <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:col-span-2 lg:grid-cols-3">
          {stats.map(({ icon: Icon, ...s }) => (
            <li key={s.label}>
              <Link href={home + s.to} className="stat block h-full rounded-md border p-4 transition-colors sm:p-5" style={{ background: `linear-gradient(110deg, white 45%, color-mix(in oklab, ${s.color} 20%, white))` }}>
                <span className="flex gap-3 max-sm:flex-col sm:items-center">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full text-white" style={{ background: s.color }}><Icon size={22} aria-hidden /></span>
                  <span className="leading-snug font-medium">{s.label}</span>
                </span>
                <span className="mt-4 block font-display text-xl leading-tight font-bold sm:text-2xl 2xl:text-3xl">{s.value}</span>
                <span className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm">
                  {s.trend && <span className={`flex items-center gap-1 font-semibold ${s.trend.up ? "text-green-800" : "text-red-800"}`}>{s.trend.up ? <TrendingUp size={15} aria-hidden /> : <TrendingDown size={15} aria-hidden />}{s.trend.text}</span>}
                  <span className="text-muted">{s.note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <Card title="আজকের উপস্থিতি" action={more("/attendance", "শ্রেণি অনুযায়ী")} className="lg:max-xl:col-span-2">
          <div aria-hidden className="flex h-12 gap-1">
            {today.map((t) => t.count > 0 && <span key={t.key} title={`${t.label}: ${num(t.count)}`} className="min-w-2 rounded" style={{ flexGrow: t.count, background: t.color }} />)}
          </div>
          <ul className="mt-5 space-y-3.5">
            {today.map((t) => (
              <li key={t.key} className="flex items-center gap-2.5">
                <span aria-hidden className="size-3 rounded-sm" style={{ background: t.color }} /> {t.label}
                <span className="ml-auto text-sm text-muted">{num(t.count)} জন</span>
                <span className="w-12 text-right font-semibold">{percent(t.count, taken)}</span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="grid min-w-0 gap-5 lg:col-span-2 lg:grid-cols-2 xl:grid-rows-[auto_1fr]">
          <Card title="ফি আদায়ের হিসাব" action={more("/fees", "বাকির তালিকা")} className="lg:col-span-2">
            <MonthChart kind="stack" months={YEAR} series={[{ name: "আদায়", ...main, values: collected }, { name: "বাকি", color: ORANGE, ink: INK, values: YEAR.map((m, i) => feesBilled(students, m) - collected[i]) }]} />
          </Card>
          <Card title="নোটিশ বোর্ড" action={more("/notices")}>
            {notices.length === 0 && <Empty>এখনো কোনো নোটিশ নেই।</Empty>}
            <ul className="space-y-5">
              {notices.slice(0, 4).map((n, i) => (
                <li key={n.id} className="flex gap-3.5">
                  <Round color={COLORS[i % COLORS.length]}><Bell size={19} aria-hidden /></Round>
                  <div className="min-w-0">
                    <h3 className="leading-snug font-semibold">{n.title}</h3>
                    <p className="line-clamp-2 text-sm text-muted">{n.text}</p>
                    <p className="text-sm">{formatDate(n.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="ছুটির আবেদন" action={more("/leaves")}>
            {pendingLeaves.length === 0 ? <Empty>অপেক্ষায় কোনো আবেদন নেই।</Empty> : (
              <ul className="space-y-5">
                {pendingLeaves.slice(0, 4).map((l) => {
                  const Avatar = l.who === "teacher" ? TeacherAvatar : StudentAvatar;
                  return (
                    <li key={l.id} className="flex gap-3.5">
                      <Avatar islamic={madrasa} gender={l.person.gender} photo={l.person.info?.photo} className="size-11 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="flex justify-between gap-3 leading-snug font-semibold"><span>{l.person.name}</span><span className="whitespace-nowrap">{num(l.days)} দিন</span></p>
                        <p className="mb-2 line-clamp-2 text-sm break-words text-muted">{l.who === "student" && `${l.person.className} (${l.person.section}), `}{formatDate(l.from)} থেকে, {l.reason}</p>
                        <DecisionButtons status={l.status} subject={`${l.person.name} এর ছুটি`} approved="অনুমোদিত" rejected="বাতিল" onDecide={(d) => decideLeave(l.id, d)} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <Card title="ক্যালেন্ডার" action={more("/events", "অনুষ্ঠান যোগ করুন")} className="lg:max-xl:col-span-2"><Calendar events={events} week={week} home={home} /></Card>

        <Card title="শিক্ষার্থী ও শিক্ষক" className="flex flex-col lg:max-xl:col-span-2 [&>:last-child]:flex-1">
          <Bubbles parts={[{ name: "ছাত্রী", color: main.color, value: girls }, { name: "ছাত্র", color: "#e2601f", value: students.length - girls }, { name: "শিক্ষক", color: PURPLE, value: teachers.length }]} />
        </Card>
        <Card title={madrasa ? "আয় (ফি ও দান) ও ব্যয়" : "আয় ও ব্যয়"} className="lg:col-span-2">
          <MonthChart kind="steps" months={YEAR} series={[{ name: "আয়", color: main.color, values: income }, { name: "ব্যয়", color: ORANGE, values: spending }]} />
        </Card>

        <Card title="আজ অনুপস্থিত শিক্ষক" action={more("/teachers")}>
          {awayTeachers.length === 0 ? <Empty>{teachersMarked ? "আজ সব শিক্ষক উপস্থিত।" : "আজকের হাজিরা নেওয়া হয়নি।"}</Empty> : (
            <ul className="space-y-5">
              {awayTeachers.slice(0, 5).map((t) => (
                <li key={t.id} className="flex items-center gap-3.5">
                  <TeacherAvatar islamic={madrasa} gender={t.gender} photo={t.info?.photo} className="size-11 shrink-0" />
                  <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{t.name}</span><a href={`tel:${t.phone}`} className="text-sm text-muted hover:underline">{t.phone}</a></span>
                  <span className="text-right text-sm"><span className="block font-semibold">{t.subject}</span><span className="text-muted">{todayLabel(t.today)}</span></span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="এ বছরের নতুন ভর্তি" action={more("/students")}>
          {joinedTotal === 0 ? <Empty>এ বছর এখনো নতুন ভর্তি নেই।</Empty> : <Donut total={joinedTotal} label="নতুন ভর্তি" parts={joined} />}
        </Card>
        {best.length > 0 ? (
          <Card title="সেরা শিক্ষার্থী" className="lg:max-xl:col-span-2">
            <ul className="space-y-4">
              {best.map((s, i) => (
                <li key={s.id} className="flex items-center gap-3.5">
                  <StudentAvatar islamic={madrasa} gender={s.gender} photo={s.info?.photo} className="size-11 shrink-0" />
                  <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{s.name}</span><span className="text-sm text-muted">{classLabel(s.className)}, রোল {num(s.roll)}</span></span>
                  <span className="text-sm text-muted">গড়</span><MarkRing value={s.marks!} color={COLORS[i % COLORS.length]} />
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <Card title="শ্রেণির উপস্থিতি" action={more("/attendance")} className="lg:max-xl:col-span-2">
            {taken === 0 ? <Empty>আজ এখনো হাজিরা নেওয়া হয়নি।</Empty> : (
              <ul className="space-y-4">
                {byClass.map((c, i) => (
                  <li key={c.name} className="flex items-center gap-3.5">
                    <Round color={COLORS[i % COLORS.length]}><GraduationCap size={20} aria-hidden /></Round>
                    <span className="flex-1"><span className="block leading-snug font-semibold">{classLabel(c.name)}</span><span className="text-sm text-muted">{num(c.taken)} জনের মধ্যে {num(c.here)} জন এসেছে</span></span>
                    <span className="text-sm text-muted">%</span><MarkRing value={(c.here / c.taken) * 100} color={COLORS[i % COLORS.length]} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {pendingResults.length > 0 && (
          <Card title="অনুমোদনের অপেক্ষায় ফল" action={more("/results")} className="lg:col-span-2 xl:col-span-3">
            <ul className="grid gap-4 md:grid-cols-3">
                {pendingResults.map((r) => (
                  <li key={r.id} className="rounded-md border border-line p-4">
                    <p className="text-lg font-semibold">{resultLabel(r)}, {r.subject}</p>
                    <p className="text-sm text-muted">{r.teacher}</p>
                    <p className="my-3">{num(r.students)} জন, গড় নম্বর <strong>{num(r.average)}</strong></p>
                    <DecisionButtons status={r.status} subject={`${resultLabel(r)} ${r.subject}`} approved="প্রকাশিত" rejected="ফেরত" onDecide={(d) => decideResult(r.id, d)} />
                  </li>
                ))}
              </ul>
          </Card>
        )}

        {madrasa && (
          <>
            <Card title="হিফজ বিভাগ" action={more("/hifz")} className="lg:col-span-2">
              <p className="mb-4 flex flex-wrap gap-x-6 gap-y-1">
                <span>মোট <strong>{num(hifz.length)}</strong> জন</span>
                <span>৩০ পারা সম্পন্ন <strong>{num(hifz.filter((s) => s.hifz! >= HIFZ_PAGES).length)}</strong> জন</span>
                <span>আজ শোনানো হয়েছে <strong>{num(hifz.filter((s) => hifzEntries[s.id]).length)}</strong> জনের</span>
              </p>
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {hifz.slice(0, 8).map((s) => (
                  <li key={s.id}>
                    <p className="flex justify-between gap-3"><span className="font-semibold">{s.name}</span><span className="text-sm whitespace-nowrap text-muted">{hifzPosition(s.hifz!)}</span></p>
                    <span aria-hidden className="mt-1 block h-2 rounded-full bg-line"><span className="block h-full rounded-full bg-brand" style={{ width: `${(paras(s.hifz!) / 30) * 100}%` }} /></span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="দান ও তহবিল" action={more("/funds")} className="lg:max-xl:col-span-2">
              <ul className="-my-3 divide-y divide-line">
                {(Object.keys(FUNDS) as Fund[]).map((f) => (
                  <li key={f} className="py-3">
                    <p className="flex justify-between gap-3 text-lg font-semibold"><span>{FUNDS[f]}</span><span>{taka(fundBalance(ledger, f))}</span></p>
                    <p className="text-sm text-muted">এ মাসে এসেছে {taka(fundTotal(ledger, "in", { fund: f, month: THIS_MONTH }))}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        )}

      </div>}
    </div>
  );
}
