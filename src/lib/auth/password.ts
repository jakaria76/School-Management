import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const COST = { N: 2 ** 15, r: 8, p: 3 };
const derive = (password: string, salt: Buffer, o: ScryptOptions) =>
  new Promise<Buffer>((done, fail) => scrypt(password.normalize("NFKC"), salt, 32, { ...o, maxmem: 256 * o.N! * o.r! }, (e, key) => (e ? fail(e) : done(key))));

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return ["scrypt", COST.N, COST.r, COST.p, salt.toString("base64url"), (await derive(password, salt, COST)).toString("base64url")].join("$");
}

let nobody: Promise<string> | undefined;
/** Takes as long for a number nobody has, so that the time does not tell which numbers are known. */
export async function checkPassword(password: string, hash: string | undefined) {
  const [, N, r, p, salt, key] = (hash ?? (await (nobody ??= hashPassword(randomBytes(16).toString("hex"))))).split("$");
  const found = await derive(password, Buffer.from(salt, "base64url"), { N: +N, r: +r, p: +p });
  return timingSafeEqual(found, Buffer.from(key, "base64url")) && !!hash;
}
