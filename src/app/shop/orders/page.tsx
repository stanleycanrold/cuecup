"use client";

import { useState } from "react";
import { stages, type Ticket } from "@/lib/orders";
import type { Application } from "@/lib/shops";
import { kes } from "@/lib/catalog";

export default function ShopOrders() {
  const [key, setKey] = useState("");
  const [orders, setOrders] = useState<Ticket[]>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState<Application[]>([]);
  async function review(id: string, status: "approved" | "declined") {
    const res = await fetch("/api/shops", { method: "PATCH", headers: { "x-publish-key": key },
      body: JSON.stringify({ id, status }) }).catch(() => null);
    if (res?.ok) await refresh();
    else setError("Could not review the application. Refresh and retry.");
  }
  async function refresh(item?: Ticket) {
    const headers = { "x-publish-key": key };
    setError("");
    try {
      if (item) {
        const response = await fetch("/api/orders", { method: "PATCH", headers,
          body: JSON.stringify({ id: item.id, stage: item.stage + 1 }) });
        if (!response.ok) throw Error();
      }
      const result = await fetch("/api/orders", { headers, cache: "no-store" });
      if (!result.ok) throw Error();
      setOrders(await result.json());
      if (key) {
        const reviews = await fetch("/api/shops", { headers, cache: "no-store" });
        const list = reviews.ok ? await reviews.json() : [];
        setPending(Array.isArray(list) ? list.filter(item => item.status === "pending") : []);
      }
    } catch {
      setError("Check your order management code and refresh orders.");
    }
  }
  return <main className="page"><div className="publisher">
    <h1>Shop orders</h1>
    <p>Approved sellers can refresh orders while signed in. Administrators can enter a management code to see all orders and applications.</p>
    <label>Order management code<input type="password" value={key} onChange={event => {
      setKey(event.target.value);
      setOrders(undefined);
      setPending([]);
    }} /></label>
    <button className="btn" onClick={() => refresh()}>Refresh orders</button>
    {error && <p role="alert">{error}</p>}
    {pending.length > 0 && <h2>Shop applications</h2>}
    {pending.map(item => <article key={item.id} className="postbox">
      <b>{item.name}</b><p>{item.place} / {item.phone}</p>
      <p>{item.kinds.join(", ")}</p>
      <button className="btn" onClick={() => review(item.id, "approved")}>Approve</button>
      <button className="btn ghost" onClick={() => review(item.id, "declined")}>Decline</button>
    </article>)}
    {orders?.length === 0 && <p>No orders yet.</p>}
    {orders?.map(item => <article className="postbox" key={item.id}>
      <b>{item.id} · {kes(item.total)}</b>
      <p>{item.summary}</p>
      {item.shipping && <div>
        <b>{item.shipping.name}</b> <a href={"tel:" + item.shipping.phone}>{item.shipping.phone}</a>
        <p>{item.shipping.addr}, Nairobi</p>
        {item.shipping.note && <p>{item.shipping.note}</p>}
        <p>{item.shipping.pay} on delivery</p>
      </div>}
      <p>{stages[item.stage]}</p>
      {item.stage < 3 && <button className="btn ghost" onClick={() => refresh(item)}>Mark as {stages[item.stage + 1].toLowerCase()}</button>}
    </article>)}
  </div></main>;
}
