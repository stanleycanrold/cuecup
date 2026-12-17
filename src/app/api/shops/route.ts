import { currentUser, saveRows } from "@/lib/accounts";
import { applications, manager, type Application } from "@/lib/shops";
import { readCatalog } from "@/lib/database";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (manager(request)) return Response.json(applications(), { headers });
  const user = await currentUser();
  if (!user) return fail("Please sign in.", 401);
  return Response.json(applications().find(item => item.owner === user.id) || null, { headers });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return fail("Sign in to apply.", 401);
  if (request.headers.get("content-type") !== "application/json" ||
      Number(request.headers.get("content-length")) > 4096) return fail("Invalid request.");
  const body = await request.json().catch(() => null);
  const name = String(body?.name || "").trim();
  const place = String(body?.place || "").trim();
  if (!name || name.length > 60 || !place || place.length > 160 || !Array.isArray(body.kinds) ||
      !body.kinds.length || body.kinds.length > 5 ||
      !body.kinds.every((k: unknown) => typeof k === "string" && k.length <= 40)) return fail("Check your shop details.");
  const rows = applications();
  if (rows.some(r => r.owner === user.id && r.status !== "declined")) return fail("You already applied.", 409);
  const taken = [...readCatalog().map(p => p.shop || "CueCup"), ...rows.filter(r => r.status !== "declined").map(r => r.name)];
  if (taken.some(n => n.toLowerCase() === name.toLowerCase())) return fail("This shop name is in use.", 409);
  const row: Application = { id: crypto.randomUUID(), owner: user.id, phone: user.phone, name, place, kinds: body.kinds, status: "pending" };
  saveRows("shops.json", [row, ...rows]);
  return Response.json(row, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!manager(request)) return fail("Access denied.", 403);
  const body = await request.json().catch(() => null);
  if (!["approved", "declined"].includes(body?.status)) return fail("Invalid review.");
  const rows = applications();
  const row = rows.find(item => item.id === body.id && item.status === "pending");
  if (!row) return fail("Application already reviewed.", 409);
  row.status = body.status;
  saveRows("shops.json", rows);
  return Response.json({ ok: true });
}
