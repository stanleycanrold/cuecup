"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Icon } from "@/components/icons";
import { Steps } from "@/components/cart-view";
import { arrivalWindow, kes, PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function CheckoutView() {
  const router = useRouter();
  const store = useStore();
  const [error, setError] = useState("");
  const mpesa = store.pay === "M-Pesa";
  const name = store.draft.name || store.user?.name || "";
  const phone = store.draft.phone || store.user?.phone || "";
  const mpesaNumber = store.draft.mp || phone;

  if (!store.ready) {
    return (
      <div className="page">
        <h1>Checkout</h1>
        <div className="empty">Loading checkout…</div>
      </div>
    );
  }

  if (!store.count) {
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

  function place() {
    const missing = !name.trim() || !(phone.trim() || mpesaNumber.trim()) || !store.draft.addr.trim();
    if (missing) {
      setError("Please add your name, phone and delivery address.");
      return;
    }
    const details = { ...store.draft, name, phone, mp: mpesaNumber };
    store.setDraft(details);
    store.placeOrder(details);
    router.push("/placed");
  }

  return (
    <div className="page ckpg">
      <Steps step={2} />
      <div className="ckh">
        <Link className="back" href="/cart">
          ← Cart
        </Link>
        <h1>Checkout</h1>
        <span className="sec">
          <Icon name="lock" size={14} /> Secure
        </span>
      </div>
      <p className="arr"><b>Demo checkout.</b> Use test details only. No M-Pesa prompt, charge, SMS, or delivery will occur.</p>
      <div className="twocol">
        <div className="formcol">
          <section className="ck">
            <h2>
              <i>1</i>Deliver to
            </h2>
            <Label htmlFor="nm">Full name</Label>
            <Input
              className="f"
              id="nm"
              value={name}
              autoComplete="name"
              onChange={(event) => store.setDraft({ name: event.target.value })}
            />
            <Label htmlFor="ph">Phone</Label>
            <Input
              className="f"
              id="ph"
              value={phone}
              inputMode="tel"
              placeholder="07xx xxx xxx"
              autoComplete="tel"
              onChange={(event) => store.setDraft({ phone: event.target.value })}
            />
            <Label htmlFor="ad">Delivery address, Nairobi</Label>
            <Textarea
              className="f"
              id="ad"
              rows={2}
              placeholder="Estate, street, apartment"
              value={store.draft.addr}
              onChange={(event) => store.setDraft({ addr: event.target.value })}
            />
            <Label htmlFor="nt">Rider note (optional)</Label>
            <Input
              className="f"
              id="nt"
              value={store.draft.note}
              placeholder="e.g. blue gate opposite the mall"
              onChange={(event) => store.setDraft({ note: event.target.value })}
            />
            <div className="arr">
              Arrives <b>{arrivalWindow()}</b>. Delivery timing is illustrative only.
            </div>
          </section>
          <section className="ck">
            <h2>
              <i>2</i>Pay with
            </h2>
            <button
              type="button"
              className={`opt ${mpesa ? "on" : ""}`}
              onClick={() => store.setPay("M-Pesa")}
            >
              <span className="rd" />
              <span>
                <b>M-Pesa</b>
                <br />
                <small>Simulate an M-Pesa payment. No prompt will be sent.</small>
              </span>
            </button>
            {mpesa ? (
              <>
                <Label htmlFor="mp">M-Pesa number</Label>
                <Input
                  className="f"
                  id="mp"
                  value={mpesaNumber}
                  inputMode="tel"
                  onChange={(event) => store.setDraft({ mp: event.target.value })}
                />
              </>
            ) : null}
            <button
              type="button"
              className={`opt ${mpesa ? "" : "on"}`}
              onClick={() => store.setPay("Cash")}
            >
              <span className="rd" />
              <span>
                <b>Pay on delivery</b>
                <br />
                <small>Simulate payment on delivery. No rider will be dispatched.</small>
              </span>
            </button>
          </section>
          <section className="ck">
            <h2>
              <i>3</i>Review items
            </h2>
            {Object.keys(store.cart).map((id) => {
              const product = PRODUCTS[Number(id)];
              return (
                <div className="card" key={id} style={{ margin: "8px 0 0", padding: 0, background: "none" }}>
                  <img src={product.img} alt="" />
                  <div className="grow" style={{ fontSize: 13 }}>
                    {product.name}
                    <br />
                    <small style={{ color: "#5f5f5f" }}>
                      Qty {store.cart[id]} · {product.shop || "CueCup shop"}
                    </small>
                  </div>
                  <b>{kes(product.price * store.cart[id])}</b>
                </div>
              );
            })}
          </section>
        </div>
        <aside className="cks">
          <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Order summary</h2>
          <div className="tot">
            <span>Items ({store.count})</span>
            <b>{kes(store.subtotal)}</b>
          </div>
          <div className="tot">
            <span>Delivery</span>
            <b>{store.fee ? kes(store.fee) : "FREE"}</b>
          </div>
          <div className="tot g">
            <span>Order total</span>
            <span>{kes(store.total)}</span>
          </div>
          <p className="hold">
            No money is collected in this demo. Questions?{" "}
            <Link href="/help">
              <u>WhatsApp us</u>
            </Link>
          </p>
          <div className="ctabar">
            <p id="err" role="alert">
              {error}
            </p>
            <Button type="button" className="btn" id="place" onClick={place}>
              {mpesa ? `Simulate M-Pesa payment · ${kes(store.total)}` : "Place demo order · pay on delivery"}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
