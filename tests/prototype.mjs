// Run against an isolated local build. This creates test products and orders.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const base = "http://127.0.0.1:3917";
const shop = { "x-publish-key": process.env.CUECUP_PUBLISH_KEY };
const post = (path, body, headers = {}) => fetch(base + path, { method: "POST", body, headers });
const form = new FormData();
for (const [name, value] of Object.entries({ name: "Test lamp", shop: "Test shop", price: 1250, delivery: 100, cat: "Home" })) form.set(name, value);
form.set("file", new Blob([await readFile("public/media/lamp.jpg")], { type: "image/jpeg" }), "lamp.jpg");
assert.equal((await post("/api/publish", form)).status, 403);
const product = await post("/api/publish", form, shop);
assert.equal(product.status, 201);
const { id } = await product.json();
const page = () => fetch(base + "/product/" + id).then(r => r.text());
const html = await page();
assert.match(html, /Test lamp/);
const img = html.match(/\/api\/media\/[a-f0-9-]+\.jpg/)[0];
assert.equal((await fetch(base + img)).status, 200);
const video = new FormData();
video.set("product", id);
video.set("file", new Blob([await readFile(process.argv[2])], { type: "video/mp4" }), "test.mp4");
const demo = process.env.CUECUP_DEMO_UPLOADS === "1";
assert.equal((await post("/api/publish", video)).status, demo ? 200 : 403);
if (!demo) assert.equal((await post("/api/publish", video, shop)).status, 200);
const clip = (await page()).match(/\/api\/media\/[a-f0-9-]+\.mp4/)[0];
assert.equal((await fetch(base + clip, { headers: { Range: "bytes=0-31" } })).status, 206);
if (demo) {
  assert.equal((await post("/api/publish", video)).status, 200);
  const updated = await page();
  assert.ok(updated.includes(clip), "The earlier video remains available");
  assert.ok(new Set(updated.match(/\/api\/media\/[a-f0-9-]+\.mp4/g)).size >= 2);
}
const order = total => post("/api/orders", JSON.stringify({ items: [{ i: id, n: 2 }], total, shipping: { name: "Test", phone: "0712345678", addr: "Test Lane, Nairobi", pay: "Cash" } }));
assert.equal((await order(2500)).status, 409);
const receipt = await (await order(2600)).json();
shop["x-publish-key"] = process.env.CUECUP_ORDERS_KEY;
const customer = { "x-order-token": receipt.token };
const advance = async (stage, headers) => (await fetch(base + "/api/orders", {
  method: "PATCH", headers, body: JSON.stringify({ id: receipt.id, stage }),
})).status;
assert.equal(await advance(4, customer), 403);
assert.equal(await advance(2, shop), 409);
for (const stage of [1, 2, 3]) assert.equal(await advance(stage, shop), 200);
assert.equal(await advance(4, shop), 403);
assert.equal(await advance(4, customer), 200);
assert.equal((await (await fetch(base + "/api/orders", { headers: customer })).json()).stage, 4);
console.log("Passed uploads, product display, byte ranges, totals, order stages and payment permissions");
