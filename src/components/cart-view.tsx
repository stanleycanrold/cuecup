"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { arrivalWindow, kes } from "@/lib/catalog";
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

function CartHeader({ count }: { count: number }) {
  return (
    <div className="cart-header">
      <Link href="/" aria-label="Back to shopping">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M13 3 6 10l7 7" stroke="currentColor" strokeWidth="2" />
        </svg>
      </Link>
      <h1>Your cart ({count})</h1>
      <Link href="/help">Need help?</Link>
    </div>
  );
}

const subscribeHydration = () => () => {};

export function CartView() {
  const { products: PRODUCTS } = useStore();
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const { ready, cart, count, lastWatched, subtotal, fee, total, setQuantity, removeFromCart } = useStore();
  const ids = Object.keys(cart);

  if (!hydrated || !ready) {
    return (
      <div className="page cartpg">
        <CartHeader count={0} />
        <h1>Your cart</h1>
        <div className="empty">Loading your cart…</div>
      </div>
    );
  }

  if (!ids.length) {
    return (
      <div className="page cartpg">
        <CartHeader count={count} />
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
    <div className="page cartpg">
      <CartHeader count={count} />
      <div className="cart-delivery">
        <Icon name="truck" size={16} />
        <span>
          {fee ? <>Delivery in Nairobi · {kes(fee)}</> : "You get free delivery in Nairobi"}
          {" "}({arrivalWindow()})
        </span>
      </div>
      <div className="cartlay">
        <section className="cartbox">
          <h1>Your cart</h1>
          {ids.map((id) => {
            const product = PRODUCTS[Number(id)];
            const colour = product.id === 0 ? product.colors?.[0]?.[0] : undefined;
            return (
              <div className="cline" key={id}>
                <Link href={`/product/${id}`}>
                  <img src={product.img} alt={product.name} />
                </Link>
                <div className="mid">
                  <div className="nm">{product.name}</div>
                  <div className="sub desktop-detail">{colour ? `Colour: ${colour}` : product.shop || (product.colors?.[0] ? `Colour: ${product.colors[0][0]}` : "CueCup")}</div>
                  <div className="sub mobile-detail">
                    {colour ? <>{colour} · sold by </> : "Sold by "}{product.shop || "CueCup"}
                  </div>
                  <b className="mobile-detail item-price">{kes(product.price * cart[id])}</b>
                  <div className="qtyline">
                    <div className="stepper">
                      <button
                        type="button"
                        disabled={cart[id] <= 1}
                        aria-label={"Decrease quantity of " + product.name}
                        onClick={() => setQuantity(Number(id), cart[id] - 1)}
                      >
                        −
                      </button>
                      <b>{cart[id]}</b>
                      <button
                        type="button"
                        disabled={cart[id] >= 5}
                        aria-label={"Increase quantity of " + product.name}
                        onClick={() => setQuantity(Number(id), cart[id] + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button type="button" className="rm" onClick={() => removeFromCart(Number(id))}>
                      Remove
                    </button>
                  </div>
                  {lastWatched === product.id && (
                    <span className="mobile-detail recommended">Recommended by @{product.by}</span>
                  )}
                </div>
                <b className="pr">{kes(product.price * cart[id])}</b>
              </div>
            );
          })}
        </section>
        <aside className="cartsum">
          <div className="line">
            <span className="icount">Items <i>(</i>{count}<i>)</i></span>
            <b>{kes(subtotal)}</b>
          </div>
          <div className="line">
            <span>Delivery</span>
            <b className={fee ? undefined : "free"}>{fee ? kes(fee) : "FREE"}</b>
          </div>
          <div className="line total">
            <span>Total</span>
            <b>{kes(total)}</b>
          </div>
          <div className="cart-protection">
            <Icon name="shield" size={14} />
            CueCup holds your payment until you confirm delivery.
          </div>
          <div className="cart-action">
            <Link className="btn" href="/checkout">
              <span className="desktop-detail">Proceed to checkout</span>
              <span className="mobile-detail">Checkout · {kes(total)}</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
