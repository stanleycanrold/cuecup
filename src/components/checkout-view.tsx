"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useMobileLayout } from "@/lib/use-mobile-layout";
import Link from "next/link";
import { arrivalWindow, kes } from "@/lib/catalog";
import { useStore, type Order } from "@/lib/store";

function nationalDigits(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("254")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 9);
}

function localLine(digits: string) {
  if (digits.length < 9) return digits;
  return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)}`;
}

function lineTitle(product: import("@/lib/catalog").Product) {
  if (!product) return "Item";
  if (product.id === 0 && product.colors?.[0]) return `${product.name} · ${product.colors[0][0]}`;
  return product.name;
}

export function CheckoutView() {
  const mobile = useMobileLayout();
  if (mobile === null) return <div className="empty">Loading checkout…</div>;
  return <CheckoutForm mobile={mobile} />;
}

function CheckoutForm({ mobile }: { mobile: boolean }) {
  const { products: PRODUCTS } = useStore();
  const store = useStore();
  const router = useRouter();
  const [phoneDigits, setPhoneDigits] = useState(() => nationalDigits(store.user?.phone || store.draft.phone || ""));
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<"phone" | "code" | "verified">("phone");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [name, setName] = useState(store.user?.name || store.draft.name || "");
  const split = store.draft.addr.lastIndexOf(", ");
  const [area, setArea] = useState(split < 0 ? "" : store.draft.addr.slice(split + 2));
  const [street, setStreet] = useState(split < 0 ? store.draft.addr : store.draft.addr.slice(0, split));
  const [editing, setEditing] = useState(split < 0 || !name.trim());
  const [paymentPhone, setPaymentPhone] = useState<string | null>(store.draft.mp || null);
  const [previous, setPrevious] = useState<typeof store.draft | null>(null);
  const [directions, setDirections] = useState(store.draft.note || "");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [receipt, setReceipt] = useState<Order | null>(null);

  useEffect(() => {
    if (phase !== "code" || secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [phase, secondsLeft]);

  if (!store.ready) {
    return (
      <div className="page">
        <div className="empty">Loading checkout…</div>
      </div>
    );
  }

  if (!store.count && !receipt) {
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

  const lines = receipt
    ? receipt.items.map((item) => ({ id: item.i, qty: item.n }))
    : Object.entries(store.cart).map(([id, qty]) => ({ id: Number(id), qty }));
  const subtotal = lines.reduce((sum, line) => sum + (PRODUCTS[line.id]?.price || 0) * line.qty, 0);
  const fee = receipt ? Math.max(0, receipt.total - subtotal) : store.fee;
  const total = receipt ? receipt.total : store.total;
  const shownPhone = localLine(phoneDigits);
  const welcome = (name || store.user?.name || "").trim().split(" ")[0];
  const mpesa = (receipt?.pay || store.pay) === "M-Pesa";

  function sendCode() {
    if (phoneDigits.length !== 9 || !/^[17]/.test(phoneDigits)) {
      setError("Enter a Kenyan mobile number.");
      return;
    }
    setError("");
    setCode("");
    setSecondsLeft(45);
    setPhase("code");
  }

  function verify() {
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setError("");
    setPhase("verified");
  }

  function saveAddress() {
    if (!name.trim() || !area.trim() || !street.trim()) {
      setError("Add your name, area and street.");
      return;
    }
    setError("");
    store.setDraft({ name: name.trim(), phone: shownPhone, addr: street.trim() + ", " + area.trim(), note: directions.trim() });
    setEditing(false);
    setPrevious(null);
  }

  function editAddress(fresh: boolean) {
    setPrevious({ ...store.draft, name, addr: street + ", " + area, note: directions });
    if (fresh) {
      setArea("");
      setStreet("");
      setDirections("");
    }
    setError("");
    setEditing(true);
  }

  async function place() {
    if (placing || phase !== "verified" || receipt) return;
    if (!name.trim() || !area.trim() || !street.trim()) {
      setError("Add your name, area and street.");
      return;
    }
    const paymentDigits = nationalDigits(mobile ? paymentPhone ?? shownPhone : shownPhone);
    if (mpesa && !/^(?:254|0)?[17]\d{8}$/.test((mobile ? paymentPhone ?? shownPhone : shownPhone).replace(/[\s+-]/g, ""))) {
      setError("Enter a Kenyan M-Pesa number.");
      return;
    }
    const details = {
      ...store.draft,
      name: name.trim(),
      phone: shownPhone,
      addr: `${street.trim()}, ${area.trim()}`,
      note: directions.trim(),
      mp: mpesa ? localLine(paymentDigits) : shownPhone,
    };
    store.setDraft(details);
    setPlacing(true);
    const next = await store.placeOrder(details).catch(() => null);
    setPlacing(false);
    if (!next) setError("Could not place your order. Refresh and check the total before retrying.");
    if (next) {
      setReceipt(next);
      if (mobile) router.replace("/placed");
    }
  }

  const addressFields = (
    <div className="dgrid">
      <div>
        <label htmlFor="ck-name">Full name</label>
        <input className="f" id="ck-name" value={name} autoComplete="name" onChange={(event) => setName(event.target.value)} />
      </div>
      <div>
        <label htmlFor="ck-area">Area / estate</label>
        <input className="f" id="ck-area" value={area} placeholder="Kilimani" onChange={(event) => setArea(event.target.value)} />
      </div>
      <div>
        <label htmlFor="ck-street">Street, building, house no.</label>
        <input className="f" id="ck-street" value={street} onChange={(event) => setStreet(event.target.value)} />
      </div>
      <div>
        <label htmlFor="ck-note">Delivery instructions</label>
        <input className="f" id="ck-note" value={directions} onChange={(event) => setDirections(event.target.value)} />
      </div>
    </div>
  );
  const canPlace = phase === "verified" && !(mobile && editing);
  const itemCount = lines.reduce((count, item) => count + item.qty, 0);
  return (
    <div className="page ckflow">
      <div className="ckmain">
        <section className="ckcard">
          <h2><i className="ckno">1</i>{mobile ? "Deliver to" : "Your phone number"}</h2>
          {(!mobile || phase !== "verified" || editing) && (
            <div className="phone-entry">
              {phase === "verified" ? (
                <p className="verified">
                  ✓ {shownPhone} verified{welcome ? ` · Welcome, ${welcome}` : ""}
                </p>
              ) : phase === "code" ? (
                <>
                  <p className="hint">Demo checkout for {shownPhone}. Enter any six digits. No SMS is sent.</p>
                  <div className="phoneact">
                    <input
                      className="f codein"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      aria-label="Verification code"
                      value={code.split("").join(" ")}
                      onChange={(event) => {
                        setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                        setError("");
                      }}
                    />
                    <button type="button" className="sendcode" onClick={verify}>
                      Verify
                    </button>
                    {secondsLeft > 0 ? (
                      <span className="resend">Resend in 0:{secondsLeft.toString().padStart(2, "0")}</span>
                    ) : (
                      <button type="button" className="textlink" onClick={sendCode}>
                        Resend code
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <label htmlFor="ck-phone">Mobile number</label>
                  <div className="phoneact">
                    <input
                      className="f"
                      id="ck-phone"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0712 345 678"
                      value={phoneDigits.length >= 9 ? shownPhone : phoneDigits}
                      onChange={(event) => {
                        setPhoneDigits(nationalDigits(event.target.value));
                        setError("");
                      }}
                    />
                    <button type="button" className="sendcode" onClick={sendCode}>
                      Continue
                    </button>
                  </div>
                </>
              )}
              {mobile && !receipt && phase !== "phone" && (
                <button type="button" className="textlink" onClick={() => {
                  setPhase("phone");
                  setCode("");
                  setError("");
                }}>Change number</button>
              )}
            </div>
          )}
          {mobile && !editing && (
            <>
              <div className="address-preview">
                {!receipt && <button type="button" onClick={() => editAddress(false)}>Change</button>}
                <b>{name}</b> · {shownPhone}
                <div>{area}, {street}</div>
                {directions && <p>Delivery note: {directions}</p>}
              </div>
              {!receipt && <button type="button" className="add-address" onClick={() => editAddress(true)}>+ Add a new address</button>}
            </>
          )}
          {mobile && editing && (
            <>
              {addressFields}
              <div className="address-buttons">
                <button type="button" className="sendcode" onClick={saveAddress}>Save address</button>
                {previous && <button type="button" className="textlink" onClick={() => {
                  const index = previous.addr.lastIndexOf(", ");
                  setName(previous.name);
                  setStreet(previous.addr.slice(0, index));
                  setArea(previous.addr.slice(index + 2));
                  setDirections(previous.note);
                  setEditing(false);
                  setError("");
                }}>Cancel</button>}
              </div>
            </>
          )}
          {mobile && <div className="arrival-note"><Icon name="truck" size={16} />
            <span>Arrives <b>{arrivalWindow()}</b>. Track your order in My orders after checkout.</span>
          </div>}
        </section>
        {!mobile && <section className="ckcard">
          <h2><i className="ckno">2</i> Delivery in Nairobi</h2>
          {addressFields}
          <p className="arrline">Arrives <b>{arrivalWindow()}</b></p>
        </section>}
        <section className="ckcard">
          <h2><i className="ckno">{mobile ? 2 : 3}</i>{mobile ? "Pay with" : "Payment"}</h2>
          <div className="pays">
            <button type="button" aria-pressed={mpesa} className={mpesa ? "on" : ""} onClick={() => { store.setPay("M-Pesa"); setError(""); }} disabled={!!receipt}>
              <b>M-Pesa</b>
              <small>Pay by M-Pesa when your order arrives.</small>
            </button>
            {mobile && mpesa && (
              <div className="mp-line">
                <label htmlFor="ck-mp">M-Pesa number</label>
                <input id="ck-mp" className="f" type="tel" placeholder="0712 345 678" disabled={!!receipt}
                  value={paymentPhone ?? shownPhone} onChange={event => {
                    setPaymentPhone(event.target.value);
                    setError("");
                  }} />
              </div>
            )}
            <button type="button" aria-pressed={!mpesa} className={mpesa ? "" : "on"} onClick={() => { store.setPay("Cash"); setError(""); }} disabled={!!receipt}>
              <b>Pay on delivery</b>
              <small>{mobile ? "Pay in cash when your order arrives." : "Cash on arrival"}</small>
            </button>
          </div>
        </section>
      </div>

      <aside className="ckcard cksum">
        <div className="review-items">
          <h2>{mobile ? <><i className="ckno">3</i>Review items</> : "Order summary"}</h2>
          {lines.map((line) => {
            const product = PRODUCTS[line.id];
            if (!product) return null;
            return (
              <div className="sumline" key={line.id}>
                <img src={product.img} alt="" />
                <div>
                  <b>{lineTitle(product)}</b>
                  <span>Qty {line.qty}{mobile && product.shop && " · " + product.shop}</span>
                </div>
                <b className="amt">{kes(product.price * line.qty)}</b>
              </div>
            );
          })}

        </div>
        <div className="checkout-totals">
          {mobile && <div className="sumtot"><span>Items ({itemCount})</span><span>{kes(subtotal)}</span></div>}
          <div className="sumtot">
            <span>Delivery</span>
            <b>{fee ? kes(fee) : "FREE"}</b>
          </div>
          <div className="sumtot grand">
            <span>{mobile ? "Order total" : "Total"}</span>
            <b>{kes(total)}</b>
          </div>
          {mobile && <p className="hold">Pay the shop when your order arrives. Questions? <Link href="/help">WhatsApp us</Link></p>}
          <div className={receipt ? "" : "checkout-action"}>
            {!receipt && error && <p className="autherr" role="alert">{error}</p>}
            {receipt ? (
              <div className="placedbox">
                <b>Order #{receipt.id} placed</b>
                <p>{receipt.pay === "Cash" ? "Pay on arrival." : "Pay by M-Pesa on arrival."}</p>
                <Link className="btn" href="/orders">
                  Track your order
                </Link>
              </div>
            ) : canPlace ? (
              <button type="button" className="btn" disabled={placing} onClick={place}>
                {mpesa ? "Place order, pay " + kes(total) + " on arrival" : "Place order, pay on delivery"}
              </button>
            ) : (
              <button type="button" className="btn wait" disabled>
                {phase === "verified" ? "Save your address first" : "Verify your phone first"}
              </button>
            )}
          </div>
          {!mobile && !receipt && <p className="hold">Pay the shop when your order arrives.</p>}
        </div>
      </aside>
    </div>
  );
}
