"use client";

import { useState } from "react";
import { stages, type Ticket } from "@/lib/orders";
import { kes } from "@/lib/catalog";

export default function ShopOrders() {
  const [key, setKey] = useState("");
  const [orders, setOrders] = useState<Ticket[]>();
  const [error, setError] = useState("");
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
    } catch {
      setError("Check your order management code and refresh orders.");
    }
  }
  return <main className="page"><div className="publisher">
    <h1>Shop orders</h1>
    <label>Order management code<input type="password" value={key} onChange={event => {
      setKey(event.target.value);
      setOrders(undefined);
    }} /></label>
    <button className="btn" onClick={() => refresh()}>Refresh orders</button>
    {error && <p role="alert">{error}</p>}
    {orders?.length === 0 && <p>No orders yet.</p>}
    {orders?.map(item => <article className="postbox" key={item.id}>
      <b>{item.id} · {kes(item.total)}</b>
      <p>{item.summary}</p>
      <p>{stages[item.stage]}</p>
      {item.stage < 3 && <button className="btn ghost" onClick={() => refresh(item)}>Mark as {stages[item.stage + 1].toLowerCase()}</button>}
    </article>)}
  </div></main>;
}
