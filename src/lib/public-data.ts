import { studentsIn, TYPES, type AdminData, type InstitutionType } from "@/lib/admin/data";
import { getSchool } from "@/lib/schools";
import { KINDS, LISTED_STATUSES, type PublicData } from "@/lib/site";

const COLORS: Record<InstitutionType, { brand: string; accent: string }> = {
  school: KINDS.school,
  kindergarten: KINDS.kindergarten,
  madrasa: KINDS.madrasa,
  college: { brand: "#6b2433", accent: "#f0b98d" },
  coaching: { brand: "#7a4310", accent: "#f7c873" },
  training: { brand: "#3d4a5c", accent: "#9fd3c7" },
};

/** The part of the admin records that the public website may show. */
export function publicData(data: AdminData): PublicData {
  return {
    institutions: data.institutions
      .filter((i) => LISTED_STATUSES.includes(i.status))
      .map((i) => {
        const school = getSchool(i.slug);
        const { brand, accent } = school?.theme ?? COLORS[i.type];
        const open = i.campuses.filter((c) => !c.until);
        return {
          slug: i.slug, name: i.name, type: i.type, typeLabel: TYPES[i.type], address: i.address,
          branches: open.map((c) => c.name), students: studentsIn({ ...i, campuses: open }), website: !!school, theme: { brand, accent },
        };
      }),
  };
}
