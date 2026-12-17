import { randomBytes, timingSafeEqual } from "node:crypto";
import { accounts, currentUser, passwordHash, setSession } from "@/lib/accounts";

const fail = (error: string, status = 400) => Response.json({ error }, { status });
const attempts = new Map<string, number[]>();
let pending = 0;

export async function GET() {
  const user = await currentUser();
  return Response.json(user, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (request.headers.get("content-type") !== "application/json" ||
      request.headers.get("sec-fetch-site") === "cross-site") return fail("Invalid request.", 403);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 2048) return fail("Invalid request.");
  const input = await request.json().catch(() => null);
  if (input?.action === "logout") {
    await setSession(null);
    return Response.json({ ok: true });
  }
  const phone = String(input?.phone || "").replace(/\s/g, "").replace(/^(\+?254)/, "0");
  const password = input?.password;
  const name = String(input?.name || "").trim();
  const register = input?.action === "register";
  if (!/^0[17]\d{8}$/.test(phone) || typeof password !== "string" || password.length < 10 ||
      password.length > 128 || (register && (!name || name.length > 80))) {
    return fail("Enter a Kenyan mobile number and a password of 10 to 128 characters.");
  }
  const now = Date.now();
  for (const [key, times] of attempts) if (times.at(-1)! < now - 300000) attempts.delete(key);
  const times = (attempts.get(phone) || []).filter(time => time > now - 300000);
  if (pending >= 2 || times.length >= 8) return fail("Please wait and try again.", 429);
  attempts.set(phone, [...times, now]);
  pending++;
  try {
    const existing = accounts().users.find(u => u.phone === phone);
    const salt = existing?.salt || randomBytes(16).toString("hex");
    const hash = await passwordHash(password, salt);
    if (register) {
      if (existing || !await setSession({ id: crypto.randomUUID(), name, phone, salt, hash: hash.toString("hex") }, true)) {
        return fail("Could not register. Try signing in.", 409);
      }
    } else {
      if (!existing || !timingSafeEqual(hash, Buffer.from(existing.hash, "hex"))) return fail("Check your phone and password.", 401);
      await setSession(existing);
    }
    attempts.delete(phone);
    return Response.json({ ok: true });
  } finally {
    pending--;
  }
}
