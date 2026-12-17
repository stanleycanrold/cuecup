// Run only against a disposable container using local media.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const base = "http://127.0.0.1:3917/api/";
const admin = { "x-publish-key": process.env.CUECUP_ORDERS_KEY };
const request = (path, method, data, headers = {}) => fetch(base + path, {
  method, headers: { "content-type": "application/json", ...headers },
  body: data && JSON.stringify(data),
});
const password = randomUUID();
const login = async (name, phone) => {
  const res = await request("session", "POST", { action: "register", name, phone, password });
  assert.equal(res.status, 200);
  return { cookie: res.headers.get("set-cookie").split(";")[0] };
};
const seller = await login("Seller", "0712345678");
const buyer = await login("Buyer", "0712345679");
const creator = await login("Creator", "0712345670");
const identity = await (await request("session", "GET", null, creator)).json();
assert.ok(identity.id);
assert.equal(identity.hash, undefined);
const shop = await request("shops", "POST", { name: "Demo Furnishings", place: "Nairobi", kinds: ["Home"] }, seller);
assert.equal(shop.status, 201);
const { id } = await shop.json();
const review = { id, status: "approved" };
assert.equal((await request("shops", "PATCH", review, seller)).status, 403);
assert.equal((await request("shops", "PATCH", review, admin)).status, 200);
const form = new FormData();
form.set("name", "Table light");
form.set("price", "500");
form.set("shop", "Wrong shop");
form.set("cat", "Home");
form.set("file", new Blob([await readFile("public/media/lamp.jpg")], { type: "image/jpeg" }), "lamp.jpg");
const publish = headers => fetch(base + "publish", { method: "POST", body: form, headers });
assert.equal((await publish(buyer)).status, 403);
const product = await publish(seller);
assert.equal(product.status, 201);
const i = (await product.json()).id;
const shipping = { name: "Buyer", phone: "0712345679", addr: "Nairobi", pay: "Cash" };
const order = await request("orders", "POST", { items: [{ i, n: 1 }], shipping, total: 500, referrals: { [i]: identity.id } }, buyer);
assert.equal(order.status, 201);
const receipt = await order.json();
const own = headers => request("orders?mine", "GET", null, headers).then(r => r.json());
assert.equal((await own(buyer))[0].id, receipt.id);
assert.equal((await own(seller)).length, 0);
const queue = await (await request("orders", "GET", null, seller)).json();
assert.equal(queue.length, 1);
assert.equal(queue[0].shipping.addr, "Nairobi");
assert.match(queue[0].summary, /Demo Furnishings/);
assert.equal(queue[0].token, undefined);
assert.equal((await request("orders", "GET", null, buyer)).status, 403);
assert.equal((await request("orders", "PATCH", { id: receipt.id, stage: 1 }, seller)).status, 200);
const earnings = async () => (await request("orders?earnings", "GET", null, creator)).json();
assert.deepEqual(await earnings(), [{ id: i, amount: 60, paid: false }]);
for (const stage of [2, 3]) assert.equal((await request("orders", "PATCH", { id: receipt.id, stage }, seller)).status, 200);
assert.equal((await request("orders", "PATCH", { id: receipt.id, stage: 4 }, { "x-order-token": receipt.token })).status, 200);
assert.deepEqual(await earnings(), [{ id: i, amount: 60, paid: true }]);
assert.equal((await request("session", "POST", { action: "logout" }, buyer)).status, 200);
assert.equal((await request("orders?mine", "GET", null, buyer)).status, 401);
assert.equal((await request("session", "POST", { action: "login", phone: shipping.phone, password: "wrong-password" })).status, 401);
const again = await request("session", "POST", { action: "login", phone: shipping.phone, password });
assert.equal(again.status, 200);
assert.equal((await own({ cookie: again.headers.get("set-cookie").split(";")[0] }))[0].stage, 4);
console.log("Passed account isolation, sessions, shop approval, product ownership and order history");
