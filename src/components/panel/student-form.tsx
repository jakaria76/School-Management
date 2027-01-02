"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { chip, formClass, grid, SaveBar, Star, useAnswers, western } from "@/components/panel/form-parts";
import { digits, formatDate, num } from "@/lib/admin/data";
import { admissionSections, GUARDIANS } from "@/lib/panel/admission";
import { HIFZ_PAGES, TODAY, type Gender, type Student } from "@/lib/panel/data";
import { roomOf, sectionNames } from "@/lib/panel/classes";
import type { Info } from "@/lib/panel/form";
import { usePanel } from "@/lib/panel/store";

/** Admits a student, or with `student` changes what was written about one. */
export function StudentForm({ student }: { student?: Student }) {
  const { classes, type, madrasa, students, sections: allSections, rooms, nextId, addStudent, updateStudent, home } = usePanel();
  const router = useRouter();
  const answers = useAnswers(student?.info ?? (student ? { fatherPhone: student.phone } : {}));
  const { info, errorText, clear, errors } = answers;
  const [className, setClass] = useState(student?.className ?? "");
  const [gender, setGender] = useState<Gender | "">(student?.gender ?? "");
  const [chosenSection, setSection] = useState(student?.section ?? "");
  const [stay, setStay] = useState(!student?.residential ? "day" : student.lillah ? "lillah" : "resident");
  const [guardian, setGuardian] = useState(info.guardian ?? "father");

  const names = sectionNames(allSections, className);
  // Boys and girls have separate sections in a madrasa.
  const section = madrasa ? (gender === "female" ? "বালিকা" : "বালক") : names.includes(chosenSection) ? chosenSection : names[0];
  const mates = students.filter((s) => s.id !== student?.id && s.className === className && s.section === section);
  const seats = roomOf(rooms, allSections.find((s) => s.className === className && s.name === section)?.room)?.seats;
  const full = !!seats && mates.length >= seats;
  const nextRoll = Math.max(0, ...mates.map((s) => s.roll)) + 1;
  const stays = student?.className === className && student.section === section;
  const startsHifz = className === "হিফজ" && (!student || student.hifz === null);
  const sections = admissionSections({ type, guardian, residential: stay !== "day", sameAddress: answers.sameAddress, payBy: answers.payBy });
  const back = student ? `${home}/students/${student.id}` : `${home}/students`;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const element = e.currentTarget;
    const form = new FormData(element);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const given: Info = { guardian, ...answers.read(form, sections) };

    const roll = Number(western(get("roll"))) || nextRoll;
    const found: Info = {};
    const holder = mates.find((s) => s.roll === roll);
    if (holder) found.roll = `রোল ${num(roll)} ${holder.name} এর। অন্য রোল দিন।`;
    const twin = given.birthReg && students.find((s) => s.id !== student?.id && s.info?.birthReg === given.birthReg);
    if (twin) found.birthReg = `এই নম্বরে ${twin.name} আগে থেকেই ভর্তি আছে।`;
    if (answers.fail(element, found)) return;

    const input = {
      name: get("name"), gender: gender as Gender, className, section, roll,
      phone: given[guardian === "other" ? "guardianPhone" : `${guardian}Phone`],
      fee: stay === "lillah" ? 0 : Number(get("fee")),
      residential: stay !== "day", lillah: stay === "lillah",
      info: given,
    };
    const hifz = startsHifz ? Math.min(HIFZ_PAGES, Number(get("paras")) * 20) : null;
    if (!student) router.push(`${home}/students/${addStudent({ ...input, hifz })}`);
    else {
      // The position a hifz student has reached belongs to the daily lessons, not to this form.
      updateStudent(student.id, className === "হিফজ" && !startsHifz ? input : { ...input, hifz });
      router.push(back);
    }
  };

  const whoGuards = (
    <fieldset className="mb-5">
      <legend className="font-medium">অভিভাবক কে<Star /></legend>
      <div className="mt-1.5 flex flex-wrap gap-3">
        {Object.entries(GUARDIANS).map(([key, label]) => <label key={key} className={chip}><input type="radio" name="guardian" checked={guardian === key} onChange={() => setGuardian(key)} className="size-5 accent-brand" /> {label}</label>)}
      </div>
    </fieldset>
  );

  return (
    <div className="dash">
      <PageHead title={student ? "তথ্য বদলান" : "নতুন শিক্ষার্থী ভর্তি"} text={student ? student.name : "লাল তারা দেওয়া ঘরগুলো পূরণ করতেই হবে।"} back={{ href: back, label: student ? "শিক্ষার্থীর পাতা" : "শিক্ষার্থীর তালিকা" }} />
      <form onSubmit={submit} className={formClass}>
        <Card title="ভর্তির তথ্য" className="xl:col-span-2">
          <div className={`${grid} lg:grid-cols-3 2xl:grid-cols-4`}>
            <label className="font-medium">নাম (বাংলায়)<Star /><input name="name" required pattern=".*\S.*" maxLength={80} defaultValue={student?.name} className="field" /></label>
            <label className="font-medium">ছাত্র বা ছাত্রী<Star /><select name="gender" required value={gender} onChange={(e) => setGender(e.target.value as Gender)} className="field"><option value="" disabled>বাছাই করুন</option><option value="male">ছাত্র</option><option value="female">ছাত্রী</option></select></label>
            <label className="font-medium">শ্রেণি<Star /><select name="class" required value={className} onChange={(e) => setClass(e.target.value)} className="field"><option value="" disabled>বাছাই করুন</option>{classes.map((c) => <option key={c}>{c}</option>)}</select></label>
            {!madrasa && <label className="font-medium">শাখা<Star /><select name="section" value={section} onChange={(e) => setSection(e.target.value)} className="field">{names.map((s) => <option key={s}>{s}</option>)}</select></label>}
            <label className="font-medium">রোল<input key={`${className}-${section}`} name="roll" inputMode="numeric" pattern="[0-9০-৯]{1,4}" title="শুধু সংখ্যা লিখুন" defaultValue={stays ? student.roll : ""} placeholder={className ? `খালি রাখলে ${num(nextRoll)}` : "খালি রাখলে নিজে বসবে"} aria-invalid={!!errors.roll} onChange={() => clear("roll")} className="field" />{errorText("roll")}</label>
            {madrasa && <label className="font-medium">থাকা<Star /><select name="stay" value={stay} onChange={(e) => setStay(e.target.value)} className="field"><option value="day">অনাবাসিক</option><option value="resident">আবাসিক</option><option value="lillah">লিল্লাহ বোর্ডিং (ফ্রি)</option></select></label>}
            {stay !== "lillah" && <label className="font-medium">মাসিক ফি (টাকা)<Star /><input name="fee" type="number" required min={0} step={1} defaultValue={student?.fee} className="field" /></label>}
            {startsHifz && <label className="font-medium">আগে মুখস্থ (পারা)<Star /><input name="paras" type="number" required min={0} max={30} step={1} defaultValue={0} className="field" /></label>}
          </div>
          {full && <p role="status" className="mt-4 rounded-md border border-amber-400 bg-amber-50 px-3 py-2 font-medium text-amber-900">{className} ({section}) এর রুমে {num(seats)}টি সিট, আগে থেকেই {num(mates.length)} জন আছে।</p>}
          <p className="mt-5 border-t border-line pt-4 text-sm text-muted">আইডি <strong className="text-ink">{digits(student?.id ?? nextId)}</strong>{!student && <>, ভর্তির তারিখ <strong className="text-ink">{formatDate(TODAY)}</strong>। দুটোই নিজে থেকে বসে। অভিভাবকের মোবাইল নম্বর দিয়েই পরে শিক্ষার্থীর লগইন হবে।</>}</p>
        </Card>
        {sections.map((s) => answers.card(s, s.id === "guardian" && whoGuards))}
        <SaveBar label={student ? "জমা রাখুন" : "ভর্তি করুন"} back={back} />
      </form>
    </div>
  );
}

export function EditStudent({ id }: { id: string }) {
  const { students } = usePanel();
  const student = students.find((s) => s.id === id);
  return student ? <StudentForm key={id} student={student} /> : <NoStudent />;
}

export function NoStudent() {
  const { home } = usePanel();
  return <><PageHead title="শিক্ষার্থী পাওয়া যায়নি" back={{ href: `${home}/students`, label: "শিক্ষার্থীর তালিকা" }} /><Card><Empty>এই আইডির কোনো শিক্ষার্থী এই তালিকায় নেই।</Empty></Card></>;
}
