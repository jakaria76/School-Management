// Demo sign-in. It shows how the login will work, and protects nothing: the records are in
// the browser and everyone has the same password. When the database exists the server
// checks the password and sets the session cookie, and this file goes.

export type SessionRole = "head" | "teacher" | "student" | "admin";
export type Session = { id: string; at: number };
export const DEMO_PASSWORD = "123456";
export const DEMO_ADMIN = "admin";

const sessionKey = (place: string, role: SessionRole) => `session-v1-${place}-${role}`;
const stores = () => [window.localStorage, window.sessionStorage];

/** place: the school's slug, or "admin". Each role signs in for itself, so all three panels can be open side by side. */
export function readSession(place: string, role: SessionRole): Session | null {
  try {
    for (const store of stores()) {
      const saved = store.getItem(sessionKey(place, role));
      if (saved) return JSON.parse(saved);
    }
  } catch {
    // Storage blocked: nobody is signed in.
  }
  return null;
}
/** remember: stays signed in after the browser is closed. */
export function signIn(place: string, role: SessionRole, id: string, remember: boolean) {
  signOut(place, role);
  try {
    stores()[remember ? 0 : 1].setItem(sessionKey(place, role), JSON.stringify({ id, at: Date.now() } satisfies Session));
    return true;
  } catch {
    return false;
  }
}
export function signOut(place: string, role: SessionRole) {
  try {
    for (const store of stores()) store.removeItem(sessionKey(place, role));
  } catch {
    // Nothing was kept.
  }
}

/** Only a page of the same panel may follow the login. */
export const safeNext = (next: string | null, home: string) => (next && (next === home || next.startsWith(`${home}/`) || next.startsWith(`${home}?`)) && !/[\\\s]|\/\//.test(next) ? next : home);
