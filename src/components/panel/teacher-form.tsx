"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { phone } from "@/components/admin/institution-form";
import { Card, Empty, PageHead } from "@/components/admin/ui";
import { chip, formClass, grid, SaveBar, Star, useAnswers, western } from "@/components/panel/form-parts";
import { digits } from "@/lib/admin/data";
import { type Gender, type Teacher } from "@/lib/panel/data";
import type { Info } from "@/lib/panel/form";
import { usePanel } from "@/lib/panel/store";
import { teacherSections } from "@/lib/panel/teacher-record";

const plain = (v: string) => western(v).replace(/\D/g, "").slice(-11); // one phone, however it was typed

/** Adds a teacher, or with `teacher` changes what was written about one. */
export function TeacherForm({ teacher }: { teacher?: Teacher }) {
  const { classes, subjectsOf, type, small, madrasa, teachers, head, nextTeacherId, addTeacher, updateTeacher, home } = usePanel();
  const router = useRouter();
  const answers = useAnswers(teacher?.info ?? {});
  const { errors, errorText, clear } = answers;
  const [chosen, setChosen] = useState(teacher?.classes ?? []);
  const isHead = teacher?.id === head.id;
  const sections = teacherSections({ type, sameAddress: answers.sameAddress, payBy: answers.payBy });
  const subjects = [...new Set([teacher?.subject ?? "", ...(small ? classes : classes.flatMap((c) => subjectsOf(c)))])].filter(Boolean);
  const back = teacher ? `${home}/teachers/${teacher.id}` : `${home}/teachers`;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const info = answers.read(form, sections);
    const others = teachers.filter((t) => t.id !== teacher?.id);

    const found: Info = {};
    const samePhone = others.find((t) => plain(t.phone) === plain(get("phone")));
    if (samePhone) found.phone = `এই মোবাইল ${samePhone.name} এর নামে আছে।`;
    if (chosen.length === 0 && !isHead) found.classes = "অন্তত একটি শ্রেণি বাছাই করুন।";
    const sameNid = info.nid && others.find((t) => t.info?.nid === info.nid);
    if (sameNid) found.nid = `এই নম্বর ${sameNid.name} এর নামে আছে।`;
    if (answers.fail(e.currentTarget, found)) return;

    const input = {
      // The head's name comes from the software's own records of the branch.
      name: isHead ? teacher.name : get("name"),
      gender: isHead ? teacher.gender : (get("gender") as Gender),
      role: get("role"), subject: get("subject"), phone: western(get("phone")),
      classes: classes.filter((c) => chosen.includes(c)),
      info,
    };
    if (!teacher) return router.push(`${home}/teachers/${addTeacher(input)}`);
    updateTeacher(teacher.id, input);
    router.push(back);
  };

  return (
    <div className="dash">
      <PageHead title={teacher ? "তথ্য বদলান" : "নতুন শিক্ষক"} text={teacher ? teacher.name : "লাল তারা দেওয়া ঘরগুলো পূরণ করতেই হবে।"} back={{ href: back, label: teacher ? "শিক্ষকের পাতা" : "শিক্ষকের তালিকা" }} />
      <form onSubmit={submit} className={formClass}>
        <Card title="মূল তথ্য" className="xl:col-span-2">
          <div className={`${grid} lg:grid-cols-3`}>
            <label className="font-medium">নাম (বাংলায়)<Star /><input name="name" required disabled={isHead} pattern=".*\S.*" maxLength={80} defaultValue={teacher?.name} className="field disabled:bg-brand-tint" /></label>
            <label className="font-medium">পুরুষ বা মহিলা<Star /><select name="gender" required disabled={isHead} defaultValue={teacher?.gender ?? ""} className="field disabled:bg-brand-tint"><option value="" disabled>বাছাই করুন</option><option value="male">পুরুষ</option><option value="female">মহিলা</option></select></label>
            <label className="font-medium">পদ<Star /><input name="role" required pattern=".*\S.*" maxLength={60} defaultValue={teacher?.role ?? (small ? "শ্রেণি শিক্ষক" : madrasa ? "উস্তাদ" : "সহকারী শিক্ষক")} className="field" /></label>
            <label className="font-medium">{small ? "যে শ্রেণির শিক্ষক" : "বিষয়"}{!isHead && <Star />}<select name="subject" required={!isHead} defaultValue={teacher?.subject ?? ""} className="field"><option value="" disabled={!isHead}>{isHead ? "পড়ান না" : "বাছাই করুন"}</option>{subjects.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="font-medium">মোবাইল<Star /><input name="phone" {...phone} defaultValue={teacher?.phone} aria-invalid={!!errors.phone} onChange={() => clear("phone")} className="field" />{errorText("phone")}</label>
          </div>
          <fieldset className="mt-5">
            <legend className="font-medium">যেসব শ্রেণিতে পড়াবেন{!isHead && <Star />}</legend>
            <div className="mt-1.5 flex flex-wrap gap-3">
              {classes.map((c) => <label key={c} className={chip}><input type="checkbox" name="classes" value={c} checked={chosen.includes(c)} onChange={(e) => { setChosen(e.target.checked ? [...chosen, c] : chosen.filter((x) => x !== c)); clear("classes"); }} className="size-5 accent-brand" /> {c}</label>)}
            </div>
            {errorText("classes")}
          </fieldset>
          <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
            {!isHead && <>আইডি <strong className="text-ink">{digits(teacher?.id ?? nextTeacherId)}</strong>, নিজে থেকে বসে। </>}
            {isHead ? "নাম বদলাতে সফটওয়্যারের সাপোর্টে জানান।" : !teacher && "এই মোবাইল নম্বর দিয়েই পরে শিক্ষকের লগইন হবে।"}
          </p>
        </Card>
        {sections.map((s) => answers.card(s))}
        <SaveBar label={teacher ? "জমা রাখুন" : "শিক্ষক যোগ করুন"} back={back} />
      </form>
    </div>
  );
}

export function EditTeacher({ id }: { id: string }) {
  const { teachers } = usePanel();
  const teacher = teachers.find((t) => t.id === id);
  return teacher ? <TeacherForm key={id} teacher={teacher} /> : <NoTeacher />;
}

export function NoTeacher() {
  const { home } = usePanel();
  return <><PageHead title="শিক্ষক পাওয়া যায়নি" back={{ href: `${home}/teachers`, label: "শিক্ষকের তালিকা" }} /><Card><Empty>এই আইডির কোনো শিক্ষক এই তালিকায় নেই।</Empty></Card></>;
}
