import { createHash, randomBytes, scrypt } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { dataDir } from "./database";

export type Account = { id: string; name: string; phone: string; hash: string; salt: string };
type Session = { digest: string; account: string; expires: number };
type Accounts = { users: Account[]; sessions: Session[] };

export function readRows<T>(file: string, initial: T): T {
  const path = join(dataDir, file);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : initial;
}

export function saveRows(file: string, data: unknown) {
  mkdirSync(dataDir, { recursive: true });
  const path = join(dataDir, file);
  writeFileSync(path + ".tmp", JSON.stringify(data), { mode: 0o600 });
  renameSync(path + ".tmp", path);
}

export function accounts() {
  return readRows<Accounts>("accounts.json", { users: [], sessions: [] });
}

export function passwordHash(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (error, key) => error ? reject(error) : resolve(key));
  });
}

const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const age = 60 * 60 * 24 * 14;

export async function currentUser() {
  const token = (await cookies()).get("cc-session")?.value;
  if (!token) return null;
  const db = accounts();
  const session = db.sessions.find(s => s.digest === digest(token) && s.expires > Date.now());
  const user = session && db.users.find(u => u.id === session.account);
  return user ? { id: user.id, name: user.name, phone: user.phone } : null;
}

export async function setSession(user: Account | null, register = false) {
  const jar = await cookies();
  const old = digest(jar.get("cc-session")?.value || "");
  const db = accounts();
  if (register && user) {
    if (db.users.some(item => item.phone === user.phone)) return false;
    db.users.push(user);
  }
  db.sessions = db.sessions.filter(s => s.expires > Date.now() && s.digest !== old);
  const token = randomBytes(32).toString("hex");
  if (user) db.sessions.push({ digest: digest(token), account: user.id, expires: Date.now() + age * 1000 });
  saveRows("accounts.json", db);
  jar.set("cc-session", user ? token : "", {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: user ? age : 0,
  });
  return true;
}
