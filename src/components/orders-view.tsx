"use client";

import { useState } from "react";
import { LatestOrder, MobileOrders } from "@/components/mobile-orders";
import { useMobileLayout } from "@/lib/use-mobile-layout";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { kes, PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/lib/store";

const STEPS = ["Placed", "Packed", "Out for delivery", "Delivered"];

type Past = {
  id: string;
  placed: string;
  total: number;
  pay: string;
  headline: string;
  step: number;
  dates: string[];
  lines: { productId?: number; name?: string; img?: string; detail: string }[];
  delivered?: string;
};

const HISTORY: Past[] = [
  {
    id: "CC-1043",
    placed: "10 DEC",
    total: 3099,
    pay: "PAID BY M-PESA",
    headline: "Arriving today, 2–5 pm",
    step: 2,
    dates: ["10 Dec", "11 Dec", "Today", ""],
    lines: [{ productId: 0, detail: "Black · Qty 1 · KES 2,899" }],
  },
  {
    id: "CC-1040",
    placed: "9 DEC",
    total: 1450,
    pay: "PAY ON DELIVERY",
    headline: "Arrives Thu 12 – Sat 14 Dec",
    step: 0,
    dates: ["9 Dec", "", "", ""],
    lines: [{ productId: 2, detail: "Qty 1 · KES 1,250 + KES 200 delivery" }],
  },
];

const DELIVERED: Past[] = [
  {
    id: "CC-980",
    placed: "26 NOV",
    total: 1050,
    pay: "PAID BY M-PESA",
    headline: "",
    step: 3,
    dates: [],
    lines: [{ productId: 6, detail: "" }],
    delivered: "Delivered 28 Nov · KES 1,050",
  },
  {
    id: "CC-964",
    placed: "15 NOV",
    total: 1100,
    pay: "PAID BY M-PESA",
    headline: "",
    step: 3,
    dates: [],
    lines: [{ name: "Ceramic mug, white, set of 2", img: "/media/mug.svg", detail: "" }],
    delivered: "Delivered 15 Nov · KES 1,100",
  },
];

function Track({ step, dates }: { step: number; dates: string[] }) {
  return (
    <div className="track">
      <i className="bar" style={{ width: `${((step + 1) / 4) * 100}%` }} />
      {STEPS.map((label, index) => (
        <div key={label} className={index <= step ? "on" : ""}>
          <b>{label}</b>
          <span>{dates[index] || ""}</span>
        </div>
      ))}
    </div>
  );
}

function OrderLines({ order }: { order: Past }) {
  return (
    <>
      {order.lines.map((line) => {
        const product = line.productId != null ? PRODUCTS[line.productId] : undefined;
        return (
          <div className="orditem" key={line.name || line.productId}>
            <img src={line.img || product?.img} alt="" />
            <div>
              <b>{line.name || product?.name}</b>
              <span>{order.delivered || line.detail}</span>
            </div>
            <Link href={line.productId != null ? `/product/${line.productId}` : "/search"}>View item</Link>
          </div>
        );
      })}
    </>
  );
}

function OrderCard({ order, got, onReceived }: { order: Past; got?: boolean; onReceived?: (id: string) => void }) {
  if (order.delivered) {
    return (
      <article className="ordcard">
        <OrderLines order={order} />
      </article>
    );
  }
  return (
    <article className="ordcard">
      <p className="meta">
        ORDER #{order.id} · PLACED {order.placed} · {kes(order.total)} · {order.pay}
      </p>
      {got ? <p className="got">✓ Delivered today</p> : <h3>{order.headline}</h3>}
      {got ? null : <Track step={order.step} dates={order.dates} />}
      <OrderLines order={order} />
      {order.step === 2 && !got ? (
        <div className="ordacts">
          <button type="button" className="btn" onClick={() => onReceived?.(order.id)}>
            I received it
          </button>
          <Link className="btn ghost" href="/help">
            Report a problem
          </Link>
        </div>
      ) : null}
    </article>
  );
}

export function OrdersView() {
  const mobile = useMobileLayout();
  const { user, signOut, order } = useStore();
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "earnings">("orders");
  const [received, setReceived] = useState<string[]>([]);
  if (mobile === null) return null;
  if (mobile) return <MobileOrders />;
  const name = user?.name?.trim() || "Guest";
  const phone = user?.phone || "";

  return (
    <div className="page ordpg">
      <aside className="ordside">
        <div className="ordwho">
          <span className="ava" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
          <div>
            <b>{name}</b>
            <span>{phone}</span>
          </div>
        </div>
        <nav className="ordnav">
          <button type="button" className={tab === "orders" ? "on" : ""} onClick={() => setTab("orders")}>
            Your orders
          </button>
          <button type="button" className={tab === "earnings" ? "on" : ""} onClick={() => setTab("earnings")}>
            Your earnings
          </button>
        </nav>
        <button
          type="button"
          className="textlink out"
          onClick={() => {
            signOut();
            router.push("/");
          }}
        >
          Sign out
        </button>
      </aside>
      <div>
        {tab === "earnings" ? (
          <section className="ordcard">
            <h2>Your earnings</h2>
            <p>Earnings show here after a buyer confirms the order arrived.</p>
          </section>
        ) : (
          <>
            <h1>Your orders</h1>
            {order && <LatestOrder order={order} />}
            {HISTORY.map((item) => (
              <OrderCard
                key={item.id}
                order={item}
                got={received.includes(item.id)}
                onReceived={(id) => setReceived((current) => (current.includes(id) ? current : [...current, id]))}
              />
            ))}
            <h2 className="delh">Delivered</h2>
            {DELIVERED.map((item) => (
              <OrderCard key={item.id} order={item} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
