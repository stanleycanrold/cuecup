import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { dataDir, readCatalog } from "@/lib/database";
import { deliveryFee } from "@/lib/catalog";
import { stages, type Ticket } from "@/lib/orders";

type RecordRow = Ticket & { token: string };
const path = join(dataDir, "orders.json");

function authorized(request: Request) {
  const key = process.env.CUECUP_ORDERS_KEY;
  return !!key && request.headers.get("x-publish-key") === key;
}

function load(): RecordRow[] {
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
}
function save(rows: RecordRow[]) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(path + ".tmp", JSON.stringify(rows));
  renameSync(path + ".tmp", path);
}
const reject = (status = 400) => new Response(null, { status });

export function GET(request: Request) {
  if (authorized(request)) {
    return Response.json(load().map(({ id, summary, stage, total }) => ({ id, summary, stage, total })));
  }
  const row = load().find(item => item.token === request.headers.get("x-order-token"));
  return row ? Response.json({ stage: row.stage }) : reject(403);
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > 8192) return reject(413);
  const body = await request.json().catch(() => null);
  if (!Array.isArray(body?.items) || !body.items.length || body.items.length > 100) return reject();
  const catalog = readCatalog();
  const products = [];
  const summary = [];
  let subtotal = 0;
  for (const item of body.items) {
    const product = catalog[item?.i];
    if (!product || !Number.isInteger(item.i) || !Number.isInteger(item.n) || item.n < 1 || item.n > 5) return reject();
    products.push(product);
    subtotal += item.n * product.price;
    summary.push((product.shop || "CueCup") + " / " + product.name + " x " + item.n);
  }
  const total = subtotal + deliveryFee(products);
  if (total !== body.total) return reject(409);
  const row = { id: "CC-" + crypto.randomUUID().slice(0, 8), token: crypto.randomUUID(),
    total, summary: summary.join(", "), stage: 0 };
  save([row, ...load()]);
  return Response.json(row, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const rows = load();
  const row = rows.find(item => item.id === body?.id);
  if (!row) return reject(404);
  const paying = row.stage === stages.length - 2;
  if (paying ? request.headers.get("x-order-token") !== row.token : !authorized(request)) return reject(403);
  if (body.stage !== row.stage + 1 || body.stage >= stages.length) return reject(409);
  row.stage++;
  save(rows);
  return Response.json({ stage: row.stage });
}
