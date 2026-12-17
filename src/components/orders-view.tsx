"use client";

import { useState } from "react";
import { LatestOrder, MobileOrders } from "@/components/mobile-orders";
import { useMobileLayout } from "@/lib/use-mobile-layout";
import Link from "next/link";
import { useStore } from "@/lib/store";

export function OrdersView() {
  const mobile = useMobileLayout();
  const { user, signOut, orders } = useStore();
  const [tab, setTab] = useState<"orders" | "earnings">("orders");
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
            {orders.map(item => <LatestOrder key={item.id} order={item} />)}
            {!orders.length && <p>No orders yet. <Link href="/">Keep shopping</Link></p>}
          </>
        )}
      </div>
    </div>
  );
}
