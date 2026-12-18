import { approvedShop, manager } from "@/lib/shops";
import { accounts, currentUser, readRows, saveRows } from "@/lib/accounts";
import { readCatalog } from "@/lib/database";
import { deliveryFee } from "@/lib/catalog";
import { stages, type Ticket } from "@/lib/orders";

/**
 * Node route for prototype orders. Requests use either the session/management
 * scope or a per-order guest token. Records contain private delivery details;
 * list responses must stay scoped and non-cacheable. Payment state here is a
 * workflow marker, not a provider charge or settlement confirmation.
 */
type RecordRow = Ticket & { token: string; shop?: string; owner?: string; items?: { i: number; n: number }[]; credits?: { creator: string; amount: number; id: number }[] };

async function sellerAccess(request: Request) {
  if (manager(request)) return { all: true, shop: "" };
  return { all: false, shop: approvedShop((await currentUser())?.id) };
}

function load(): RecordRow[] {
  return readRows<RecordRow[]>("orders.json", []);
}
function save(rows: RecordRow[]) {
  saveRows("orders.json", rows);
}
const reject = (status = 400) => new Response(null, { status });

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (new URL(request.url).searchParams.has("earnings")) {
    const user = await currentUser();
    if (!user) return reject(401);
    return Response.json(load().flatMap(row => (row.credits || [])
      .filter(credit => credit.creator === user.id)
      .map(({ amount, id }) => ({ amount, id, paid: row.stage === 4 }))), { headers });
  }
  if (new URL(request.url).searchParams.has("mine")) {
    const user = await currentUser();
    if (!user) return reject(401);
    const orders = load().filter(item => item.owner === user.id && item.shipping && item.items).map(item => ({
      id: item.id, token: item.token, stage: item.stage, items: item.items, total: item.total,
      pay: item.shipping!.pay, paid: item.stage === 4, addr: item.shipping!.addr,
      phone: item.shipping!.phone, time: new Date(item.created!).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" }),
    }));
    return Response.json(orders, { headers });
  }
  const access = await sellerAccess(request);
  if (!request.headers.has("x-order-token") && (access.all || access.shop)) {
    return Response.json(load().filter(item => access.all || item.shop === access.shop).map(({ id, summary, stage, total, shipping, created }) => ({ id, summary, stage, total, shipping, created })), { headers });
  }
  const row = load().find(item => item.token === request.headers.get("x-order-token"));
  return row ? Response.json({ stage: row.stage }, { headers }) : reject(403);
}

export async function POST(request: Request) {
  if (!Number(request.headers.get("content-length")) || Number(request.headers.get("content-length")) > 8192) return reject(413);
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.items) || !body.items.length || body.items.length > 100) return reject();
  const owner = (await currentUser())?.id;
  const shipping = {
    name: String(body.shipping?.name || "").trim(),
    addr: String(body.shipping?.addr || "").trim(),
    note: String(body.shipping?.note || "").trim(),
    phone: String(body.shipping?.phone || "").replace(/\s/g, ""),
    pay: body.shipping?.pay,
  };
  if (!shipping.name || shipping.name.length > 100 || !shipping.addr || shipping.addr.length > 300 ||
      shipping.note.length > 500 || !/^0[17]\d{8}$/.test(shipping.phone) ||
      !["Cash", "M-Pesa"].includes(shipping.pay)) return reject();
  const catalog = readCatalog();
  const seen = new Set<number>();
  const products: typeof catalog = [];
  const summary = [];
  const creators = new Set(accounts().users.map(item => item.id));
  const credits = [];
  let subtotal = 0;
  for (const item of body.items) {
    const product = catalog[item?.i];
    if (!product || !Number.isInteger(item.i) || !Number.isInteger(item.n) || item.n < 1 || item.n > 5) return reject();
    if (seen.has(item.i)) return reject();
    seen.add(item.i);
    const creator = body.referrals?.[item.i];
    if (creator && creator !== owner && creators.has(creator)) {
      credits.push({ creator, id: item.i, amount: Math.round(product.price * 0.12) * item.n });
    }
    products.push(product);
    subtotal += item.n * product.price;
    summary.push((product.shop || "CueCup") + " / " + product.name + " x " + item.n);
  }
  const total = subtotal + deliveryFee(products);
  if (total !== body.total) return reject(409);
  const row = { id: "CC-" + crypto.randomUUID().slice(0, 8), token: crypto.randomUUID(),
    total, summary: summary.join(", "), stage: 0, shipping, created: new Date().toISOString(),
    owner, credits, shop: products.every(p => p.shop === products[0].shop) ? products[0].shop : undefined, items: body.items.map(({ i, n }: { i: number; n: number }) => ({ i, n })) };
  save([row, ...load()]);
  return Response.json({ id: row.id, token: row.token, stage: row.stage }, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const access = await sellerAccess(request);
  const rows = load();
  const row = rows.find(item => item.id === body?.id);
  if (!row) return reject(404);
  // The final transition is a buyer acknowledgment. Seller/operator access
  // advances fulfillment but must not substitute for the buyer's order token.
  const paying = row.stage === stages.length - 2;
  if (paying ? request.headers.get("x-order-token") !== row.token : !(access.all || (access.shop && access.shop === row.shop))) return reject(403);
  if (body.stage !== row.stage + 1 || body.stage >= stages.length) return reject(409);
  row.stage++;
  save(rows);
  return Response.json({ stage: row.stage });
}
