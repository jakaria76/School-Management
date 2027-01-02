"use client";

import { useState } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Campus } from "@/lib/schools";
import { useLang, useT } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "./section-title";

/** Address, phone and map. With several campuses, picking one moves the map to it. */
export function CampusContact({ name, campuses, email, hours }: { name: string; campuses: Omit<Campus, "teachers">[]; email: string; hours: string }) {
  const t = useT();
  const [chosen, setChosen] = useState(campuses[0].id);
  const campus = campuses.find((c) => c.id === chosen)!;
  const several = campuses.length > 1;
  return (
    <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
      <div>
        <SectionTitle title={t(several ? "আমাদের ব্রাঞ্চ" : "যোগাযোগ")} />
        <address className="mt-7 space-y-5 text-lg not-italic">
          {campuses.map((c) => (
            <div key={c.id} className={several ? `rounded-xl border bg-white p-5 shadow-sm transition-colors ${c.id === chosen ? "border-brand ring-1 ring-brand" : "border-line"}` : "space-y-5"}>
              {several && <h3 className="mb-2 text-xl font-bold">{c.name}</h3>}
              <p className="flex gap-3"><MapPin className="mt-1 shrink-0 text-brand" aria-hidden /> {c.address}</p>
              <p className="flex gap-3"><Phone className="mt-1 shrink-0 text-brand" aria-hidden /> <a href={`tel:${c.phoneHref}`} className="hover:underline">{c.phone}</a></p>
              {several && <Button type="button" size="touch" variant={c.id === chosen ? "default" : "outline"} aria-pressed={c.id === chosen} onClick={() => setChosen(c.id)} className="mt-3">{t("মানচিত্রে দেখুন")}</Button>}
            </div>
          ))}
          {email && <p className="flex gap-3"><Mail className="mt-1 shrink-0 text-brand" aria-hidden /> <a href={`mailto:${email}`} className="hover:underline">{email}</a></p>}
          {hours && <p className="flex gap-3"><Clock className="mt-1 shrink-0 text-brand" aria-hidden /> {hours}</p>}
        </address>
      </div>
      <iframe
        title={t(`${name}${several ? `, ${campus.name}` : ""} এর মানচিত্র`)}
        src={`https://www.google.com/maps?q=${encodeURIComponent(campus.mapQuery)}&hl=${useLang()}&output=embed`}
        loading="lazy"
        className="h-96 w-full rounded-xl border border-line bg-white lg:h-full lg:min-h-96"
      />
    </div>
  );
}
