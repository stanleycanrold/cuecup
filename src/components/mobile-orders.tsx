"use client";

import Link from "next/link";
import { useState } from "react";
import { stages } from "@/lib/orders";
import { arrivalWindow, kes } from "@/lib/catalog";
import { type Order, useStore } from "@/lib/store";

export function MobileReceipt({ order }: { order: Order }) {
  const { products: PRODUCTS } = useStore();
  const { markPaid } = useStore();
  const stage = order.stage ?? (order.paid ? 4 : 0);
  const count = order.items.reduce((sum, item) => sum + item.n, 0);
  const shops = new Set(order.items.map(item => PRODUCTS[item.i]?.shop || "CueCup")).size;
  return (
    <div className="mobile-receipt">
      <div className="receipt-banner">
        <h1>{stages[stage]}</h1>
        <p>{kes(order.total)} / {order.pay} {order.paid ? "recorded" : "on delivery"}</p>
      </div>
      {stage === 3 && <section className="receipt-panel">
        <p>Confirm only after paying the shop. This button records your payment status.</p>
        <button className="btn" onClick={markPaid}>Mark as paid</button>
      </section>}
      <section className="receipt-panel">
        <div className="receipt-number">
          <b>Order #{order.id}</b><span>Arrives {order.arrival || arrivalWindow()}</span>
        </div>
        <ol className="receipt-steps">
          {stages.map((title, index) => (
            <li key={title} className={index <= stage ? "complete" : ""}>
              <b>{title}</b>
            </li>
          ))}
        </ol>
      </section>
      <div className="receipt-panel parcel">
        {order.items.slice(0, 2).map(item => (
          <img key={item.i} src={PRODUCTS[item.i].img} alt={PRODUCTS[item.i].name} />
        ))}
        <div>
          {count} {count === 1 ? "item" : "items"} · from {shops} {shops === 1 ? "shop" : "shops"}
          <span>Delivering to {order.addr}</span>
        </div>
      </div>
      <div className="receipt-actions">
        <Link className="btn" href="/orders">Track order</Link>
        <Link className="btn" href="/">Keep shopping</Link>
      </div>
      <Link className="receipt-help" href="/help">Problem with payment? WhatsApp CueCup</Link>
    </div>
  );
}

function Item({ id, qty, title }: { id: number; qty: number; title?: string }) {
  const { products: PRODUCTS } = useStore();
  const product = PRODUCTS[id];
  return (
    <Link className="shipment-item" href={`/product/${id}`}>
      <img src={product.img} alt="" />
      <div>{title || product.name}<span>Qty {qty} · {kes(product.price * qty)}</span></div>
    </Link>
  );
}

export function LatestOrder({ order }: { order: Order }) {
  const { selectOrder } = useStore();
  const stage = order.stage ?? (order.paid ? 4 : 0);
  return (
    <article className="shipment">
      <div className="shipment-meta">
        <span>ORDER #{order.id} · {order.time}</span>
        <span>{kes(order.total)} · {order.paid ? "Marked paid" : "Pay on delivery"}</span>
      </div>
      <div className="shipment-body">
        <h2>{stages[stage]}</h2>
        <p>Delivery · {order.addr}</p>
        <div className="shipment-progress"><i style={{ width: (stage + 1) * 20 + "%" }} /></div>
        {order.items.map(item => <Item key={item.i} id={item.i} qty={item.n} />)}
        <Link href="/placed" onClick={() => selectOrder(order.id)} className="btn">{stage === 3 ? "Confirm payment" : "View order"}</Link>
      </div>
    </article>
  );
}

export function MobileOrders() {
  const { orders } = useStore();
  const [past, setPast] = useState(false);
  const active = orders.filter(item => !item.paid);
  const completed = orders.filter(item => item.paid);
  const list = past ? completed : active;
  return <div className="mobile-orders">
    <div className="orders-heading">
      <h1>My orders</h1>
      <button aria-pressed={!past} onClick={() => setPast(false)}>Active ({active.length})</button>
      <button aria-pressed={past} onClick={() => setPast(true)}>Past ({completed.length})</button>
    </div>
    {list.map(item => <LatestOrder key={item.id} order={item} />)}
    {!list.length && <div className="empty">{past ? "No completed orders yet." : "No active orders."} <Link href="/">Keep shopping</Link></div>}
  </div>;
}
