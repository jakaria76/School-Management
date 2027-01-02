import type { Role } from "@/lib/auth/roles";
import { readSession } from "@/lib/auth/session";
import { SignedIn } from "./signed-in";

/** Draws a panel only for someone the server knows to be signed in to it. The layout is not
 *  drawn again on every page, so whatever reads or changes records must ask readSession too. */
export async function Gate({ place, role, children }: { place: string; role: Role; children: React.ReactNode }) {
  const session = await readSession(place, role);
  if (!session) return <SignedIn place={place} role={role} who={null} />;
  const { id, campus, person, choices } = session;
  return <SignedIn place={place} role={role} who={{ id, role, campus, person, choices }}>{children}</SignedIn>;
}
