import { studentsIn, TYPES, type AdminData } from "@/lib/admin/data";
import { colourOf } from "@/lib/admin/site-fields";
import { getSchool } from "@/lib/schools";
import { LISTED_STATUSES, type PublicData } from "@/lib/site";

/** The part of the admin records that the public website may show. */
export function publicData(data: AdminData): PublicData {
  return {
    institutions: data.institutions
      .filter((i) => LISTED_STATUSES.includes(i.status))
      .map((i) => {
        const school = getSchool(i.slug);
        const { brand, accent } = school?.theme ?? colourOf(i.type, i.info?.colour);
        const open = i.campuses.filter((c) => !c.until);
        return {
          slug: i.slug, name: i.name, type: i.type, typeLabel: TYPES[i.type], address: i.address,
          branches: open.map((c) => c.name), students: studentsIn({ ...i, campuses: open }), website: !!school || !!i.site, theme: { brand, accent },
        };
      }),
  };
}
