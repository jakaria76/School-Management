export type Role = "head" | "teacher" | "student" | "admin";
/** Who is signed in to a panel, as the server knows them. */
export type Who = { id: string; role: Role; campus: string; person: string };
/** One panel that a mobile number opens. */
export type Choice = { id: string; role: Role; name: string; detail: string };

const PATHS = { head: "/panel", teacher: "/teacher", student: "/student", admin: "" };
export const homeOf = (place: string, role: Role) => `/${place}${PATHS[role]}`;

/** Only a page of the same panel may follow the login. */
export const safeNext = (next: string | null, home: string) => (next && (next === home || next.startsWith(`${home}/`) || next.startsWith(`${home}?`)) && !/[\\\s]|\/\//.test(next) ? next : home);

// Everyone in the made-up records has this password (scripts/db.ts).
export const DEMO_PASSWORD = "123456";
// Opens the admin panel, and in every demo branch the head's, a teacher's and a student's.
export const DEMO_ADMIN = "01500000000";
