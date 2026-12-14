"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icons";
import { Steps } from "@/components/cart-view";
import { arrivalWindow, kes, PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function PlacedView() {
  const { ready, order, markPaid, showToast } = useStore();

  if (!ready) {
    return (
      <div className="page">
        <div className="empty">Loading your order…</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="page pp" style={{ margin: "0 auto" }}>
        <h1>No order yet</h1>
        <p>Place an order and it will show up here.</p>
        <Link className="btn" href="/">
          Keep shopping
        </Link>
      </div>
    );
  }

  const mpesa = order.pay === "M-Pesa";
  const paid = mpesa && order.paid;
  const waiting = mpesa && !order.paid;
  const steps = [
    ["Order placed", `Today, ${order.time}`, true],
    [
      waiting ? "Waiting for payment" : mpesa ? "Payment received" : "Pay the rider on delivery",
      waiting ? "Approve the M-Pesa prompt" : mpesa ? "CueCup holds it until delivery" : "Cash or M-Pesa at the door",
      !waiting,
    ],
    ["Shop packs and ships", "You get an SMS with the rider's name", false],
    ["Delivered, you confirm", "Then the shop and creator get paid", false],
  ] as const;

  return (
    <div className="page pp" style={{ margin: "0 auto" }}>
      <Steps step={3} />
      <div style={{ textAlign: "center", padding: "12px 0" }}>
        <div className="ok">{waiting ? <Icon name="phone" size={28} /> : "✓"}</div>
        <h1 style={{ margin: "0 0 6px" }}>
          {paid
            ? "Paid. Your order is on its way to the shop."
            : waiting
              ? "Check your phone to pay"
              : "Order placed. Pay the rider on delivery."}
        </h1>
        <p style={{ color: "#5f5f5f", margin: 0 }}>
          {waiting ? (
            <>
              We sent an M-Pesa prompt to <b>{order.phone}</b>. Enter your PIN to pay {kes(order.total)}.
            </>
          ) : (
            <>
              {kes(order.total)} · {mpesa ? "held safely by CueCup" : "pay on delivery"}
            </>
          )}
        </p>
      </div>
      {waiting ? (
        <div className="dtl">
          <b>Didn&apos;t get the prompt?</b>
          <p style={{ margin: "6px 0", color: "#5f5f5f", fontSize: 13 }}>
            Pay manually: M-Pesa → Lipa na M-Pesa → Buy Goods → enter the till number from your SMS →{" "}
            {kes(order.total)}. Use order <b>#{order.id}</b> if asked.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <Button type="button" className="btn" onClick={() => markPaid()}>
              I&apos;ve paid
            </Button>
            <Button type="button" className="btn ghost" onClick={() => showToast("Payment prompt sent again")}>
              Resend prompt
            </Button>
          </div>
        </div>
      ) : null}
      <div className="dtl">
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
          <b>Order #{order.id}</b>
          <span style={{ color: "#5f5f5f", fontSize: 13 }}>Arrives {arrivalWindow()}</span>
        </div>
        <div className="tl">
          {steps.map((step) => (
            <div key={step[0]}>
              <span className={`dt ${step[2] ? "on" : ""}`} />
              <span>
                <b>{step[0]}</b>
                <br />
                <small>{step[1]}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="dtl" style={{ display: "flex", gap: 10, alignItems: "center" }}>
        {order.items.map((item) => (
          <img
            key={item.i}
            src={PRODUCTS[item.i].img}
            alt=""
            style={{ width: 56, height: 56, borderRadius: 10, objectFit: "cover" }}
          />
        ))}
        <span style={{ fontSize: 13 }}>
          <b>{order.items.reduce((sum, item) => sum + item.n, 0)} items</b>
          <br />
          <small style={{ color: "#5f5f5f" }}>Delivering to {order.addr}</small>
        </span>
      </div>
      <Link className="btn" style={{ marginTop: 12 }} href="/">
        Keep shopping
      </Link>
      <p style={{ textAlign: "center" }}>
        <Link href="/help">
          <u>Problem with payment? WhatsApp CueCup</u>
        </Link>
      </p>
    </div>
  );
}
