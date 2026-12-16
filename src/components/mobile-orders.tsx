"use client";

import Link from "next/link";
import { usePreference } from "@/lib/preferences";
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

type PastItem = { id: string; productId?: number; title?: string; img?: string; date: string };

const pastItems: PastItem[] = [
  { id: "CC-980", productId: 6, date: "28 Nov" },
  { id: "CC-964", title: "Ceramic mug, white, set of 2", img: "/media/mug.svg", date: "15 Nov" },
];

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
        <Link href="/placed" className="btn">{stage === 3 ? "Confirm payment" : "View order"}</Link>
      </div>
    </article>
  );
}

export function MobileOrders() {
  const { products: PRODUCTS } = useStore();
  const { order, showToast } = useStore();
  const [alerts] = usePreference("cc-order-alerts", true);
  const [past, setPast] = useState(false);
  const [received, setReceived] = usePreference("cc-sample-received");
  const delivered = received ? [{ id: "CC-1042", productId: 0, date: "today" }, ...pastItems] : pastItems;

  return (
    <div className="mobile-orders">
      <div className="orders-heading">
        <h1>My orders</h1>
        <button aria-pressed={!past} onClick={() => setPast(false)}>Active ({order ? 2 : 1})</button>
        <button aria-pressed={past} onClick={() => setPast(true)}>Past ({delivered.length})</button>
      </div>
      {!past && <>
        {order && <LatestOrder order={order} />}
        <article className="shipment">
          <div className="shipment-meta">
            <span>ORDER #CC-1042 · 10 Dec</span><span>{kes(4149)} · Paid by M-Pesa</span>
          </div>
          {!received && (
            <div className="shipment-body">
              <h2>Arriving today, 2–5 pm</h2>
              <p>Rider Peter M. is on the way · Gadget Hub KE</p>
              <div className="shipment-progress"><i style={{ width: "75%" }} /></div>
              <Item id={0} qty={1} title="Wireless headphones · Black" />
              <button className="btn" onClick={() => {
                setReceived(true);
                if (alerts) showToast("Delivery confirmed");
              }}>I received it, all good</button>
              <small>Confirm only when it’s in your hands. Not happy? <Link href="/help">Report a problem</Link></small>
            </div>
          )}
          <div className="shipment-body">
            <h2>Being packed</h2>
            <p>Glow Naturals ships by tomorrow · arrives Thu–Sat</p>
            <div className="shipment-progress"><i style={{ width: "35%" }} /></div>
            <Item id={2} qty={1} />
          </div>
        </article>
        <h2 className="recent-heading">Recently delivered</h2>
      </>}
      {delivered.map((item: PastItem) => {
        const product = item.productId == null ? null : PRODUCTS[item.productId];
        return (
          <article className="past-item" key={item.id}>
            <img src={item.img || product?.img} alt="" />
            <div>{item.title || product?.name}<span>Delivered {item.date}</span></div>
            <Link href={product ? `/product/${product.id}` : "/search"}>{product ? "Buy again" : "Find similar"}</Link>
          </article>
        );
      })}

    </div>
  );
}
