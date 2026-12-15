"use client";

import { MobileReceipt } from "@/components/mobile-orders";
import { useMobileLayout } from "@/lib/use-mobile-layout";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/icons";
import { Steps } from "@/components/cart-view";
import { arrivalWindow, kes, PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function PlacedView() {
  const mobile = useMobileLayout();
  const { ready, order, markPaid } = useStore();

  if (mobile === null || !ready) {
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

  if (mobile) return <MobileReceipt order={order} />;

  const mpesa = order.pay === "M-Pesa";
  const paid = mpesa && order.paid;
  const waiting = mpesa && !order.paid;
  const steps = [
    ["Demo order placed", `Today, ${order.time}`, true],
    [
      waiting ? "Waiting for simulated payment" : mpesa ? "Demo payment complete" : "Demo: pay on delivery",
      waiting ? "Use the demo button below" : mpesa ? "No money was collected" : "No rider will be dispatched",
      !waiting,
    ],
    ["Shop packs and ships", "Illustrative step only", false],
    ["Delivered, you confirm", "Illustrative step only", false],
  ] as const;

  return (
    <div className="page pp" style={{ margin: "0 auto" }}>
      <Steps step={3} />
      <div style={{ textAlign: "center", padding: "12px 0" }}>
        <div className="ok">{waiting ? <Icon name="phone" size={28} /> : "✓"}</div>
        <h1 style={{ margin: "0 0 6px" }}>
          {paid
            ? "Demo payment complete"
            : waiting
              ? "Simulate M-Pesa payment"
              : "Demo order placed"}
        </h1>
        <p style={{ color: "#5f5f5f", margin: 0 }}>
          {waiting ? (
            <>
              No M-Pesa prompt was sent. Use the demo button below to simulate paying {kes(order.total)}.
            </>
          ) : (
            <>
              {kes(order.total)} · {mpesa ? "no real payment taken" : "no delivery will be made"}
            </>
          )}
        </p>
      </div>
      {waiting ? (
        <div className="dtl">
          <b>Demo payment</b>
          <p style={{ margin: "6px 0", color: "#5f5f5f", fontSize: 13 }}>
            This only updates the order on this device. Do not send money or enter a PIN.
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            <Button type="button" className="btn" onClick={() => markPaid()}>
              Mark demo payment complete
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
          <u>Questions about the demo?</u>
        </Link>
      </p>
    </div>
  );
}
