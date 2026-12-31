"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Bell, BookHeart, BookOpen, CalendarCheck, CalendarClock, CalendarDays, Building2, ChevronDown, ClipboardCheck, ClipboardPen, FilePenLine, Globe, LayoutList, GraduationCap, HandHeart, LayoutDashboard, Menu, NotebookPen, PanelLeftClose, PartyPopper, RotateCcw, Search, Trophy, UserRound, Users, Wallet, X } from "lucide-react";
import { Card, PageHead } from "@/components/admin/ui";
import { AccountMenu } from "@/components/panel/account-menu";
import { AlertBell, roundButton } from "@/components/panel/alerts";
import { Crest } from "@/components/crest";
import { StudentAvatar } from "@/components/student-avatar";
import { TeacherAvatar } from "@/components/teacher-avatar";
import { useAlerts } from "@/lib/panel/use-alerts";
import { num } from "@/lib/admin/data";
import { testState } from "@/lib/panel/class-test";
import { classLabel, isGraded, TODAY } from "@/lib/panel/data";
import { usePanel } from "@/lib/panel/store";
import type { School } from "@/lib/schools";
import { ask } from "@/lib/i18n/lang";
import { LangButton } from "@/components/lang-button";

export type MenuGroup = { title: string; links: { to: string; label: string; icon: typeof Bell; count?: number; sub?: { to: string; label: string; active: boolean }[] }[] };

export function PanelShell({ role, children }: { role: "head" | "teacher" | "student"; children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { school, home: headHome, teacherHome, head, me, madrasa, gradedGroups, hifzGroup, groups: classes, isTaken, closedToday, tests, exams, ready, leaves, results, reset, small, viewer, viewers, setViewer, students, studentHome, studentLeaves, homework, isDone, campus, multi, visiting, switchCampus, teacherChoices, setTeacher } = usePanel();
  const home = { head: headHome, teacher: teacherHome, student: studentHome }[role];
  const person = role === "head" ? head : role === "teacher" ? me : viewer && { ...viewer, role: `${classLabel(viewer.className)} (${viewer.section}), রোল ${num(viewer.roll)}` };
  const isMain = campus.id === school.campuses[0].id;
  const Avatar = role === "student" ? StudentAvatar : TeacherAvatar;
  const waiting = { leaves: [...leaves, ...studentLeaves].filter((l) => l.status === "pending").length, results: results.filter((r) => r.status === "pending").length };

  const todo = viewer ? homework.filter((h) => h.group === `${viewer.className}-${viewer.section}` && h.due >= TODAY && !isDone(h.id)).length : 0;

  const untaken = closedToday ? 0 : classes.filter((g) => !isTaken(g.key)).length;
  const unmarked = me ? tests.filter((t) => t.teacherId === me.id && testState(t) === "marks").length : 0;

  const studentMenu: MenuGroup[] = !viewer ? [] : [
    { title: "", links: [{ to: "", label: "ড্যাশবোর্ড", icon: LayoutDashboard }] },
    {
      title: "পড়াশোনা",
      links: [
        { to: "/routine", label: "রুটিন", icon: CalendarDays },
        { to: "/homework", label: "হোমওয়ার্ক", icon: BookOpen, count: todo },
        { to: "/tests", label: "ক্লাস টেস্ট", icon: NotebookPen },
        ...(viewer.hifz !== null ? [{ to: "/hifz", label: "আমার হিফজ", icon: BookHeart }] : []),
        ...(small || isGraded(viewer.className) ? [{ to: "/results", label: "ফলাফল", icon: Trophy }] : []),
        ...(exams.some((e) => e.shown && e.classes.includes(viewer.className)) ? [{ to: "/exams", label: "পরীক্ষার রুটিন", icon: FilePenLine }] : []),
        { to: "/attendance", label: "উপস্থিতি", icon: CalendarCheck },
      ],
    },
    {
      title: "অন্যান্য",
      links: [
        { to: "/fees", label: "ফি", icon: Wallet },
        { to: "/leaves", label: "ছুটির আবেদন", icon: CalendarClock },
        { to: "/events", label: "অনুষ্ঠান", icon: PartyPopper },
        { to: "/notices", label: "নোটিশ", icon: Bell },
        { to: "/profile", label: "প্রোফাইল", icon: UserRound },
      ],
    },
  ];
  const teacherMenu: MenuGroup[] = !me ? [] : [
    { title: "", links: [{ to: "", label: "ড্যাশবোর্ড", icon: LayoutDashboard }] },
    {
      title: "ক্লাস",
      links: [
        { to: "/attendance", label: "হাজিরা", icon: CalendarCheck, count: untaken },
        ...(hifzGroup ? [{ to: "/hifz", label: "হিফজের সবক", icon: BookHeart }] : []),
        ...(gradedGroups.length === 0 ? [] : [{ to: "/marks", label: "নম্বর", icon: ClipboardPen }]),
        ...(exams.some((e) => e.shown) ? [{ to: "/exams", label: "পরীক্ষার রুটিন", icon: FilePenLine }] : []),
        { to: "/tests", label: "ক্লাস টেস্ট", icon: NotebookPen, count: unmarked },
        { to: "/homework", label: "হোমওয়ার্ক", icon: BookOpen },
        { to: "/routine", label: "রুটিন", icon: CalendarDays },
        { to: "/students", label: "আমার শিক্ষার্থী", icon: GraduationCap },
      ],
    },
    {
      title: "অন্যান্য",
      links: [
        { to: "/leaves", label: "ছুটির আবেদন", icon: CalendarClock },
        { to: "/events", label: "অনুষ্ঠান", icon: PartyPopper },
        { to: "/notices", label: "নোটিশ", icon: Bell },
      ],
    },
  ];
  // From one person's page, the other of the two links opens the same person; elsewhere they ask whose.
  const subMenu = (base: string, labels: { add: string; list: string }) => {
    const [, open, editing] = path.match(new RegExp(`/panel${base}/([^/]+)(/edit)?$`)) ?? [];
    const one = open && !["new", "edit", "details", "timetable"].includes(open) ? `${base}/${open}` : "";
    const onEdit = open === "edit" || !!editing;
    return [
      { to: `${base}/new`, label: labels.add, active: open === "new" },
      { to: base, label: labels.list, active: path === headHome + base },
      { to: one && !onEdit ? `${one}/edit` : `${base}/edit`, label: "তথ্য বদলান", active: onEdit },
      { to: one && onEdit ? one : `${base}/details`, label: "বিস্তারিত তথ্য", active: open === "details" || (!!one && !onEdit) },
    ];
  };
  const studentSub = subMenu("/students", { add: "নতুন শিক্ষার্থী", list: "শিক্ষার্থীর তালিকা" });
  const teacherSub = [...subMenu("/teachers", { add: "নতুন শিক্ষক", list: "শিক্ষকের তালিকা" }), { to: "/teachers/timetable", label: "শিক্ষকের রুটিন", active: path.endsWith("/panel/teachers/timetable") }];
  const attendanceSub = [["", "শিক্ষার্থীর হাজিরা"], ["/teachers", "শিক্ষকের হাজিরা"]].map(([to, label]) => ({ to: `/attendance${to}`, label, active: path === `${headHome}/attendance${to}` }));
  const classSub = [["", "শ্রেণির তালিকা"], ["/sections", "শাখা"], ["/subjects", "বিষয়"], ["/rooms", "শ্রেণিকক্ষ"]].map(([to, label]) => ({ to: `/classes${to}`, label, active: path === `${headHome}/classes${to}` }));
  const examSub = [["/exams", "পরীক্ষার তালিকা"], ["/exams/schedule", "পরীক্ষার রুটিন"], ["/exams/results", "পরীক্ষার ফল"], ["/results", "ফল অনুমোদন"], ["/exams/admit", "প্রবেশপত্র"]].map(([to, label]) => ({ to, label, active: path === headHome + to || (to === "/results" && path === `${headHome}/exams/marks`) }));
  const headMenu: MenuGroup[] = [
    { title: "", links: [{ to: "", label: "ড্যাশবোর্ড", icon: LayoutDashboard }] },
    {
      title: "মানুষ",
      links: [
        { to: "/students", label: "শিক্ষার্থী", icon: GraduationCap, sub: studentSub },
        { to: "/teachers", label: "শিক্ষক", icon: Users, sub: teacherSub },
        { to: "/attendance", label: "উপস্থিতি", icon: CalendarCheck, sub: attendanceSub },
        { to: "/leaves", label: "ছুটির আবেদন", icon: CalendarClock, count: waiting.leaves },
      ],
    },
    {
      title: "কার্যক্রম",
      links: [
        { to: "/classes", label: "শ্রেণি\u200c", icon: LayoutList, sub: classSub },
        { to: "/tests", label: "ক্লাস টেস্ট", icon: NotebookPen },
        { to: "/exams", label: "পরীক্ষা", icon: ClipboardCheck, count: waiting.results, sub: examSub },
        ...(madrasa ? [{ to: "/hifz", label: "হিফজের অগ্রগতি", icon: BookHeart }] : []),
        { to: "/fees", label: "ফি", icon: Wallet },
        ...(madrasa ? [{ to: "/funds", label: "দান ও তহবিল", icon: HandHeart }] : []),
        { to: "/events", label: "অনুষ্ঠান", icon: PartyPopper },
        { to: "/notices", label: "নোটিশ", icon: Bell },
        // Only the main branch's head opens branches.
        ...(isMain ? [{ to: "/branches", label: "ব্রাঞ্চ", icon: Building2 }] : []),
      ],
    },
  ];
  const menu = { head: headMenu, teacher: teacherMenu, student: studentMenu }[role];

  const box = useAlerts(role);

  const campusPicker = multi && !visiting && (
    <label className="mb-3 block font-medium text-ink">
      ডেমো: অন্য ব্রাঞ্চ হিসেবে দেখুন
      <select value={campus.id} onChange={(e) => { switchCampus(e.target.value); router.push(home); }} className="field min-h-11 px-2">
        {school.campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
    </label>
  );
  return (
    <Frame
      school={school}
      home={home}
      place={multi ? campus.name : undefined}
      person={person}
      Avatar={Avatar}
      menu={menu}
      ready={ready}
      reset={reset}
      banner={role === "head" && visiting && (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-accent px-4 py-1.5 text-ink sm:px-6 lg:px-8 print:hidden">
          <p className="font-medium">আপনি {campus.name} এর প্যানেলে আছেন।</p>
          <button type="button" onClick={() => { switchCampus(school.campuses[0].id); router.push(`${home}/branches`); }} className="inline-flex min-h-10 items-center gap-1.5 font-semibold underline underline-offset-4 hover:no-underline"><ArrowLeft size={17} aria-hidden /> নিজের ব্রাঞ্চে ফিরুন</button>
        </div>
      )}
      account={<AccountMenu
        name={person?.name ?? campus.name}
        role={person?.role ?? ""}
        avatar={person ? <Avatar islamic={madrasa} gender={person.gender} photo={person.info?.photo} className="size-11" /> : <span className={roundButton}><UserRound size={20} aria-hidden /></span>}
        place={school.slug}
        as={role}
        login={`/${school.slug}/login?role=${role}`}
        phoneOnly={<LangButton className="w-full justify-start gap-3 hover:bg-brand-tint" />}
        profile={!person || !ready ? undefined : role === "student" ? `${home}/profile` : role === "head" ? `${home}/teachers/${head.id}` : undefined}
      />}
      demo={<>{campusPicker}{role === "teacher" && teacherChoices.length > 1 && (
        <label className="mb-3 block font-medium text-ink">
          ডেমো: অন্য শিক্ষক হিসেবে দেখুন
          <select value={me.id} onChange={(e) => { setTeacher(e.target.value); router.push(home); }} className="field min-h-11 px-2">
            {teacherChoices.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
      )}{role === "student" && viewers.length > 1 && (
                <label className="mb-3 block font-medium text-ink">
                  ডেমো: অন্য শিক্ষার্থী হিসেবে দেখুন
                  <select value={viewer.id} onChange={(e) => { setViewer(e.target.value); router.push(home); }} className="field min-h-11 px-2">
                    {students.filter((s) => viewers.includes(s.id)).map((s) => <option key={s.id} value={s.id}>{s.className} ({s.section}), {s.name}</option>)}
                  </select>
                </label>
              )}</>}
      bar={<>
          {role === "student" ? <p className="mr-auto font-display text-lg leading-tight font-semibold max-lg:line-clamp-2 lg:hidden">{school.name}</p> : <form
            role="search"
            className="relative mr-auto max-w-md flex-1"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`${home}/students?q=${encodeURIComponent(String(new FormData(e.currentTarget).get("q")).trim())}`);
            }}
          >
            <Search size={18} aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input name="q" type="search" aria-label="শিক্ষার্থী খুঁজুন" placeholder="শিক্ষার্থী খুঁজুন" className="field mt-0 min-h-11 pl-10" />
          </form>}
          {role === "student" && viewer && ready && <>
            <p className="mr-auto text-lg max-lg:hidden">স্বাগতম, <strong className="font-semibold">{viewer.name}</strong></p>
          </>}
          {person && ready && <AlertBell key={box.who} {...box} />}
      </>}
    >
      {campus.closed ? (
        <><PageHead title="ব্রাঞ্চটি বন্ধ আছে" /><Card><p>এই ব্রাঞ্চের কেউ এখন কাজ করতে পারবেন না। তথ্য জমা আছে। চালু করতে সফটওয়্যারের সাপোর্টে যোগাযোগ করুন।</p></Card></>
      ) : !person ? (
        <><PageHead title={role === "teacher" ? "এখনো কোনো শিক্ষক নেই" : "এখনো কোনো শিক্ষার্থী নেই"} /><Card>
          <p>{campus.name} নতুন। আগে {school.terms.headOf} প্যানেল থেকে {role === "teacher" ? "শিক্ষক" : "শিক্ষার্থী"} যোগ করুন।</p>
          <Link href={`${headHome}/${role === "teacher" ? "teachers" : "students"}`} className="btn-sm btn-brand mt-4">{school.terms.headOf} প্যানেলে যান</Link>
        </Card></>
      ) : children}
    </Frame>
  );
}

/** A menu entry that opens a list of pages below it; open from the start on any of them. */
function SubMenu({ home, label, icon: Icon, active, items, count }: { count?: number; home: string; label: string; icon: typeof Bell; active: boolean; items: NonNullable<MenuGroup["links"][number]["sub"]> }) {
  const [open, setOpen] = useState(active);
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left font-medium transition-colors ${active ? "bg-brand text-white" : "hover:bg-brand-tint"}`}>
        <Icon size={20} aria-hidden /> {label}
        {!!count && <span className="ml-auto rounded-md bg-accent px-2 text-sm font-semibold text-ink">{num(count)}<span className="sr-only">টি অপেক্ষায়</span></span>}
        <ChevronDown size={18} aria-hidden className={`${count ? "" : "ml-auto"} transition-[rotate] ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul className="my-1 ml-5.5 border-l-2 border-line">
          {items.map((i) => (
            <li key={i.label} className="relative">
              <span aria-hidden className={`absolute top-1/2 -left-[5px] size-2 -translate-y-1/2 rounded-full ${i.active ? "bg-brand" : "bg-slate-300"}`} />
              <Link href={home + i.to} aria-current={i.active ? "page" : undefined} className={`ml-2.5 flex min-h-11 items-center rounded-md px-3 transition-colors hover:bg-brand-tint ${i.active ? "font-semibold text-brand" : "text-muted hover:text-ink"}`}>{i.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type FrameProps = {
  school: School;
  home: string;
  place?: string; // campus shown under the institution's name
  person?: { name: string; role: string; gender: "male" | "female"; info?: { photo?: string } };
  Avatar: typeof StudentAvatar;
  menu: MenuGroup[];
  ready: boolean;
  reset: () => void;
  bar?: React.ReactNode; // left part of the header
  account?: React.ReactNode; // at its end
  banner?: React.ReactNode;
  demo?: React.ReactNode; // demo-only controls above the reset button
  children: React.ReactNode;
};

/** Sidebar, header and page area, shared by every panel. */
export function Frame({ school, home, place, person, Avatar, menu, ready, reset, bar, account, banner, demo, children }: FrameProps) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [folded, setFolded] = useState(false); // large screens only
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <div className={`min-h-dvh bg-brand-tint print:bg-white print:pl-0 ${folded ? "" : "lg:pl-66"}`}>
      {open && <button type="button" tabIndex={-1} aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/50 lg:hidden" />}
      <aside id="panel-menu" className={`fixed inset-y-0 left-0 z-50 flex w-66 flex-col overflow-y-auto border-r border-line bg-white print:hidden transition-[translate,visibility] duration-200 ${folded ? "" : "lg:visible lg:translate-x-0"} ${open ? "" : "invisible -translate-x-full"}`}>
        <div className="flex h-18 shrink-0 items-center gap-3 border-b border-line pr-2 pl-4">
          <Crest crescent={school.type === "madrasa"} className="h-10 shrink-0" />
          <Link href={home} className="flex-1 leading-tight"><span className="block font-display text-[0.95rem] font-bold text-brand">{school.name}</span>{place && <span className="text-sm text-muted">{place}</span>}</Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="মেনু বন্ধ করুন" className="grid size-11 shrink-0 place-items-center lg:hidden"><X size={22} /></button>
          <button type="button" onClick={() => { setFolded(true); setOpen(false); }} aria-label="মেনু লুকান" title="মেনু লুকান" className="hidden size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-brand-tint hover:text-brand lg:grid"><PanelLeftClose size={20} /></button>
        </div>
        {person && (
          <div className="mx-3 mt-3 flex items-center gap-3 rounded-md bg-brand-tint p-3">
            <Avatar islamic={school.type === "madrasa"} gender={person.gender} photo={person.info?.photo} className="size-11 shrink-0" />
            <p className="leading-snug"><span className="block font-semibold">{person.name}</span><span className="text-sm text-muted">{person.role}</span></p>
          </div>
        )}
        <nav aria-label="প্যানেল মেনু" className="flex-1 p-3">
          {menu.map((g) => (
            <div key={g.title} className="mb-3">
              {g.title && <p className="px-3 pt-1 pb-1 text-sm font-medium text-muted">{g.title}</p>}
              {g.links.map(({ to, label, icon: Icon, count, sub }) => {
                const active = !!sub?.some((i) => i.active) || path === home + to || (!!to && path.startsWith(`${home}${to}/`));
                if (sub) return <SubMenu key={`${to}-${active}`} home={home} label={label} icon={Icon} active={active} items={sub} count={ready ? count : 0} />;
                return (
                  <Link key={to} href={home + to} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-md px-3 font-medium transition-colors ${active ? "bg-brand text-white" : "hover:bg-brand-tint"}`}>
                    <Icon size={20} aria-hidden /> {label}
                    {ready && !!count && <span className="ml-auto rounded-md bg-accent px-2 text-sm font-semibold text-ink">{num(count)}<span className="sr-only">টি অপেক্ষায়</span></span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="border-t border-line p-4 text-sm text-muted">
          {demo}
          <p>ডেমো তথ্য। পরিবর্তন শুধু এই ব্রাউজারে থাকে।</p>
          <button type="button" onClick={() => ask("আপনার করা সব পরিবর্তন মুছে শুরুর ডেমো ফিরে আসবে। ফেরাবেন?") && reset()} className="inline-flex min-h-9 items-center gap-1.5 font-medium text-brand hover:underline">
            <RotateCcw size={15} aria-hidden /> শুরুর অবস্থায় ফেরান
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-18 items-center gap-3 border-b border-line bg-white print:hidden px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={() => (folded && window.matchMedia("(min-width: 64rem)").matches ? setFolded(false) : setOpen(true))} aria-expanded={open} aria-controls="panel-menu" aria-label="মেনু খুলুন" className={`grid size-11 shrink-0 place-items-center rounded-md border border-line text-brand ${folded ? "" : "lg:hidden"}`}><Menu size={22} /></button>
        {bar}
        <LangButton className="bg-brand-tint text-brand hover:bg-brand hover:text-white max-sm:hidden" />
        <a href={`/${school.slug}`} target="_blank" aria-label="ওয়েবসাইট দেখুন" title="ওয়েবসাইট দেখুন" className={`${roundButton} max-sm:hidden`}><Globe size={20} /></a>
        {account}
      </header>

      {banner}
      <main className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 lg:px-8">
        {ready ? children : <p role="status" className="py-24 text-center text-muted">লোড হচ্ছে...</p>}
      </main>
    </div>
  );
}
