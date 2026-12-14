"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CREATORS, kes, PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function Steps({ step }: { step: number }) {
  return (
    <div className="steps">
      {["Cart", "Details", "Done"].map((label, index) => (
        <span key={label} style={{ display: "contents" }}>
          <span className={index < step ? "on" : ""}>
            {index + 1} {label}
          </span>
          {index < 2 ? <i /> : null}
        </span>
      ))}
    </div>
  );
}

export function CartView() {
  const { ready, cart, count, subtotal, fee, total, setQuantity, removeFromCart } = useStore();
  const ids = Object.keys(cart);

  if (!ready) {
    return (
      <div className="page">
        <h1>Your cart</h1>
        <div className="empty">Loading your cart…</div>
      </div>
    );
  }

  if (!ids.length) {
    return (
      <div className="page">
        <h1>Your cart</h1>
        <div className="empty">
          Your cart is empty.
          <br />
          <br />
          <Link className="btn" style={{ maxWidth: 260, margin: "0 auto" }} href="/">
            Keep shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page ckpg">
      <Steps step={1} />
      <div className="ckh">
        <Link className="back" href="/">
          ← Keep shopping
        </Link>
        <span className="sec">
          <Link href="/help" style={{ color: "inherit", textDecoration: "underline" }}>
            Need help?
          </Link>
        </span>
      </div>
      <h1 style={{ margin: "6px 0 12px" }}>Your cart ({count})</h1>
      <div className="twocol">
        <div>
          <div className="dn">
            <span>
              {fee ? (
                <>
                  Add <b>{kes(3000 - subtotal)}</b> more for free delivery
                </>
              ) : (
                <>
                  You get <b>free delivery</b> in Nairobi
                </>
              )}
            </span>
            <div className="pg">
              <i style={{ width: `${Math.min(100, subtotal / 30)}%` }} />
            </div>
          </div>
          {ids.map((id) => {
            const product = PRODUCTS[Number(id)];
            const creator = CREATORS[product.vids[0]];
            return (
              <div className="card" key={id}>
                <Link href={`/product/${id}`}>
                  <img src={product.img} alt="" />
                </Link>
                <div className="grow">
                  <div style={{ fontSize: 13 }}>{product.name}</div>
                  <div style={{ fontSize: 12, color: "#5f5f5f" }}>Sold by {product.shop || "a CueCup shop"}</div>
                  <b>{kes(product.price * cart[id])}</b>
                  <div className="qty" style={{ margin: "6px 0 0" }}>
                    <Button
                      type="button"
                      className="qty-btn"
                      aria-label="Less"
                      onClick={() => setQuantity(Number(id), cart[id] - 1)}
                    >
                      −
                    </Button>
                    <b>{cart[id]}</b>
                    <Button
                      type="button"
                      className="qty-btn"
                      aria-label="More"
                      onClick={() => setQuantity(Number(id), cart[id] + 1)}
                    >
                      +
                    </Button>
                    <button type="button" className="rm" onClick={() => removeFromCart(Number(id))}>
                      Remove
                    </button>
                  </div>
                  <div className="via">Recommended by @{creator.h}</div>
                </div>
              </div>
            );
          })}
        </div>
        <aside className="cks">
          <div className="tot">
            <span>Items ({count})</span>
            <b>{kes(subtotal)}</b>
          </div>
          <div className="tot">
            <span>Delivery</span>
            <b>{fee ? kes(fee) : "FREE"}</b>
          </div>
          <div className="tot g">
            <span>Total</span>
            <span>{kes(total)}</span>
          </div>
          <p className="hold">CueCup holds your payment until you confirm delivery.</p>
          <div className="ctabar">
            <Link className="btn" href="/checkout">
              Checkout · {kes(total)}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
