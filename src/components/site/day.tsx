"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ClipboardCheck, GraduationCap, LayoutDashboard } from "lucide-react";
import { StudentAvatar } from "@/components/student-avatar";
import { bn, DAY, type Kind } from "@/lib/site";
import { useT } from "@/lib/i18n/provider";
import { useKind } from "./kind";

const STATES = { present: "উপস্থিত", late: "দেরিতে", absent: "অনুপস্থিত" } as const;
type State = keyof typeof STATES;
const ORDER = Object.keys(STATES) as State[];
const FILL: Record<State, string> = { present: "bg-brand", late: "bg-accent", absent: "bg-red-700" };
/** Marks that change by themselves once, to show what the section does: [student, state]. */
const SHOW: [number, State][] = [[1, "late"], [4, "absent"], [1, "present"]];
const after = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties;
const START: State[] = ["present", "absent", "present", "late", "present"];

/** One roll call in three panels: what the teacher marks here shows at once for the head and the guardian. */
export function Day() {
  const { kind } = useKind();
  return <RollCall key={kind} kind={kind} />;
}

function RollCall({ kind }: { kind: Kind }) {
  const t = useT();
  const { group, students, head, teacher } = DAY[kind];
  const [marks, setMarks] = useState(START);
  const [last, setLast] = useState(1);
  const [sent, setSent] = useState(0); // how many marks have gone out, which replays the motion
  const [touched, setTouched] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  function mark(i: number, state: State) {
    setMarks((all) => all.map((m, n) => (n === i ? state : m)));
    setLast(i);
    setSent((n) => n + 1);
  }
  useEffect(() => {
    if (touched || !board.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [];
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timers = SHOW.map(([i, state], n) => window.setTimeout(() => mark(i, state), 1000 + n * 1600));
    }, { threshold: 0.4 });
    observer.observe(board.current);
    return () => { observer.disconnect(); timers.forEach(clearTimeout); };
  }, [touched]);
  const count = (s: State) => marks.filter((m) => m === s).length;
  const came = count("present") + count("late");
  const child = students[last];
  const islamic = kind === "madrasa";
  const title = "flex items-center gap-3 font-display text-xl font-bold";
  const icon = "grid size-11 shrink-0 place-items-center rounded-full bg-accent text-ink";

  return (
    <section id="live" className="section bg-brand-tint transition-colors duration-500">
      <div className="site-wrap">
        <div className="grid items-end gap-x-16 gap-y-3 lg:grid-cols-2">
          <h2 className="title">{t("একবার লিখলেই সবার কাছে পৌঁছে যায়")}</h2>
          <p className="text-lg text-muted">{t("নিচে হাজিরা নিয়ে দেখুন। কাউকে অনুপস্থিত করলে প্রধানের হিসাব আর অভিভাবকের পাতা সঙ্গে সঙ্গে বদলাবে।")}</p>
        </div>
        {/* Each mark runs along this cable to the other two. */}
        <div aria-hidden className="relative mt-10 h-0.5 bg-line max-lg:hidden">{sent > 0 && <span key={sent} className="signal absolute -top-[5px] h-3 w-10 -translate-x-full rounded-full bg-accent" />}</div>
        <div ref={board} className="mt-5 grid gap-5 max-lg:mt-10 lg:grid-cols-[1.35fr_1fr_1fr]">
          <div data-reveal className="rounded-md bg-white p-5 shadow-lg sm:p-6">
            <h3 className={title}><span className={icon}><ClipboardCheck size={21} aria-hidden /></span><span>{t(teacher)}<span className="block font-sans text-sm font-normal text-muted">{t(group)}</span></span></h3>
            <ul className="mt-4">
              {students.map((s, i) => (
                <li key={s.name} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line py-2.5">
                  <span className="flex items-center gap-3 font-semibold"><StudentAvatar gender={s.gender} islamic={islamic} className="size-9" />{t(s.name)}</span>
                  <span role="group" aria-label={t(s.name)} className="flex gap-1 max-sm:w-full">
                    {ORDER.map((state) => (
                      <button key={state} type="button" aria-pressed={marks[i] === state} onClick={() => { setTouched(true); mark(i, state); }} className={`min-h-11 rounded-md border px-2.5 text-sm font-semibold transition-colors max-sm:flex-1 ${marks[i] === state ? "border-ink bg-ink text-white" : "border-line hover:border-brand hover:text-brand"}`}>{t(STATES[state])}</button>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div data-reveal style={{ "--i": 1 } as CSSProperties} className="relative flex flex-col rounded-md bg-white p-5 shadow-lg sm:p-6">
            {sent > 0 && <span key={sent} aria-hidden style={after(0.25)} className="receive pointer-events-none absolute inset-0 rounded-md" />}
            <h3 className={title}><span className={icon}><LayoutDashboard size={21} aria-hidden /></span><span>{t(head)}<span className="block font-sans text-sm font-normal text-muted">{t("আজকের উপস্থিতি")}</span></span></h3>
            <p key={`came-${came}`} className="pop mt-6 origin-left font-display text-6xl leading-none font-bold text-brand">{t(`${bn(Math.round((came / marks.length) * 100))}%`)}</p>
            <p className="mt-3 text-muted">{t(`${bn(marks.length)} জনের মধ্যে ${bn(came)} জন এসেছে`)}</p>
            <div aria-hidden className="mt-5 flex h-9 gap-1">
              {ORDER.map((s) => <span key={s} style={{ flexGrow: count(s) }} className={`basis-0 rounded-sm transition-[flex-grow] duration-300 ${count(s) ? "" : "-ml-1"} ${FILL[s]}`} />)}
            </div>
            <dl className="mt-auto pt-5">
              {ORDER.map((s) => <div key={s} className="flex items-center gap-3 border-t border-line py-2"><dt className="flex flex-1 items-center gap-3"><span aria-hidden className={`size-3 rounded-sm ${FILL[s]}`} />{t(STATES[s])}</dt><dd className="font-semibold">{t(`${bn(count(s))} জন`)}</dd></div>)}
            </dl>
          </div>

          <div data-reveal style={{ "--i": 2 } as CSSProperties} className="relative flex flex-col rounded-md bg-brand p-5 text-white shadow-lg transition-colors duration-500 sm:p-6">
            <h3 className={title}><span className={icon}><GraduationCap size={21} aria-hidden /></span><span>{t("অভিভাবক")}<span className="block font-sans text-sm font-normal text-white/85">{t("শিক্ষার্থীর প্যানেলে দেখছেন")}</span></span></h3>
            {sent > 0 && <span key={sent} aria-hidden style={after(0.45)} className="receive pointer-events-none absolute inset-0 rounded-md" />}
            <div key={`child-${last}`} className="swap my-auto py-8 text-center">
              <StudentAvatar gender={child.gender} islamic={islamic} className="mx-auto size-24" />
              <p className="mt-3 text-lg font-semibold">{t(child.name)}</p>
              <p className="text-white/85">{t(group)}</p>
            </div>
            <div aria-live={touched ? "polite" : "off"} className="rounded-md bg-white px-4 py-3 text-ink">
              <p className="text-sm text-muted">{t("আজকের হাজিরা")}</p>
              <p key={marks[last]} className="swap flex items-center gap-2.5 font-display text-2xl font-bold"><span aria-hidden className={`size-3.5 rounded-sm ${FILL[marks[last]]}`} />{t(STATES[marks[last]])}</p>
            </div>
          </div>
        </div>
        <p className="mt-5 text-muted">{t("নমুনা নাম। এখানে যা চাপবেন, কোথাও জমা হবে না।")}</p>
      </div>
    </section>
  );
}
