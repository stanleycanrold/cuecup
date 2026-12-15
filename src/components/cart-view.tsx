"use client";

import Link from "next/link";
import { kes, PRODUCTS } from "@/lib/catalog";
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
    <div className="page cartpg">
      <div className="cartlay">
        <section className="cartbox">
          <h1>Your cart</h1>
          {ids.map((id) => {
            const product = PRODUCTS[Number(id)];
            const colour = product.id === 0 ? product.colors?.[0]?.[0] : undefined;
            return (
              <div className="cline" key={id}>
                <Link href={`/product/${id}`}>
                  <img src={product.img} alt="" />
                </Link>
                <div className="mid">
                  <div className="nm">{product.name}</div>
                  <div className="sub">{colour ? `Colour: ${colour}` : product.shop || (product.colors?.[0] ? `Colour: ${product.colors[0][0]}` : "CueCup")}</div>
                  <div className="qtyline">
                    <div className="stepper">
                      <button
                        type="button"
                        aria-label="Less"
                        onClick={() => setQuantity(Number(id), cart[id] - 1)}
                      >
                        −
                      </button>
                      <b>{cart[id]}</b>
                      <button
                        type="button"
                        aria-label="More"
                        onClick={() => setQuantity(Number(id), cart[id] + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button type="button" className="rm" onClick={() => removeFromCart(Number(id))}>
                      Remove
                    </button>
                  </div>
                </div>
                <b className="pr">{kes(product.price * cart[id])}</b>
              </div>
            );
          })}
        </section>
        <aside className="cartsum">
          <div className="line">
            <span className="icount">Items <i>(</i> {count} <i>)</i></span>
            <b>{kes(subtotal)}</b>
          </div>
          <div className="line">
            <span>Delivery</span>
            <b>{kes(fee)}</b>
          </div>
          <div className="line total">
            <span>Total</span>
            <b>{kes(total)}</b>
          </div>
          <Link className="btn" href="/checkout">
            Proceed to checkout
          </Link>
        </aside>
      </div>
    </div>
  );
}
