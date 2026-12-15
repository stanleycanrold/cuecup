"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { arrivalWindow, kes, PRODUCTS } from "@/lib/catalog";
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

function lineTitle(id: number) {
  const product = PRODUCTS[id];
  if (!product) return "Item";
  if (product.id === 0 && product.colors?.[0]) return `${product.name} · ${product.colors[0][0]}`;
  return product.name;
}

export function CheckoutView() {
  const store = useStore();
  const [phoneDigits, setPhoneDigits] = useState(() => nationalDigits(store.user?.phone || store.draft.phone || ""));
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<"phone" | "code" | "verified">("phone");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [name, setName] = useState(store.user?.name || store.draft.name || "");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState(store.draft.addr || "");
  const [directions, setDirections] = useState(store.draft.note || "");
  const [error, setError] = useState("");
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

  function place() {
    if (phase !== "verified" || receipt) return;
    if (!name.trim() || !area.trim() || !street.trim()) {
      setError("Add your name, area and street.");
      return;
    }
    const details = {
      ...store.draft,
      name: name.trim(),
      phone: shownPhone,
      addr: `${street.trim()}, ${area.trim()}`,
      note: directions.trim(),
      mp: shownPhone,
    };
    store.setDraft(details);
    const next = store.placeOrder(details);
    if (next) setReceipt(next);
  }

  return (
    <div className="page ckflow">
      <div className="ckmain">
        <section className="ckcard">
          <h2>
            <i className="ckno">1</i> Your phone number
          </h2>
          {phase === "verified" ? (
            <p className="verified">
              ✓ {shownPhone} verified{welcome ? ` · Welcome, ${welcome}` : ""}
            </p>
          ) : phase === "code" ? (
            <>
              <p className="hint">Enter the 6-digit code sent to {shownPhone}</p>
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
                  Send code
                </button>
              </div>
            </>
          )}
        </section>

        <section className="ckcard">
          <h2>
            <i className="ckno">2</i> Delivery in Nairobi
          </h2>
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
              <label htmlFor="ck-note">Directions for the rider</label>
              <input className="f" id="ck-note" value={directions} onChange={(event) => setDirections(event.target.value)} />
            </div>
          </div>
          <p className="arrline">
            Arrives <b>{arrivalWindow()}</b>
          </p>
        </section>

        <section className="ckcard">
          <h2>
            <i className="ckno">3</i> Payment
          </h2>
          <div className="pays">
            <button type="button" className={mpesa ? "on" : ""} onClick={() => store.setPay("M-Pesa")} disabled={!!receipt}>
              <b>M-Pesa</b>
              <small>A payment prompt pops up on your phone</small>
            </button>
            <button type="button" className={mpesa ? "" : "on"} onClick={() => store.setPay("Cash")} disabled={!!receipt}>
              <b>Pay on delivery</b>
              <small>Cash or M-Pesa to the rider</small>
            </button>
          </div>
        </section>
      </div>

      <aside className="ckcard cksum">
        <h2>Order summary</h2>
        {lines.map((line) => {
          const product = PRODUCTS[line.id];
          if (!product) return null;
          return (
            <div className="sumline" key={line.id}>
              <img src={product.img} alt="" />
              <div>
                <b>{lineTitle(line.id)}</b>
                <span>Qty {line.qty}</span>
              </div>
              <b className="amt">{kes(product.price * line.qty)}</b>
            </div>
          );
        })}
        <div className="sumtot">
          <span>Delivery</span>
          <b>{kes(fee)}</b>
        </div>
        <div className="sumtot grand">
          <span>Total</span>
          <b>{kes(total)}</b>
        </div>
        {receipt ? (
          <div className="placedbox">
            <b>Order #{receipt.id} placed</b>
            <p>{receipt.pay === "Cash" ? "Pay the rider when it arrives." : "Confirm the M-Pesa prompt on your phone."}</p>
            <Link className="btn" href="/orders">
              Track your order
            </Link>
          </div>
        ) : phase === "verified" ? (
          <>
            {error ? (
              <p className="autherr" role="alert">
                {error}
              </p>
            ) : null}
            <button type="button" className="btn" onClick={place}>
              {mpesa ? `Pay ${kes(total)} with M-Pesa` : "Place order, pay on delivery"}
            </button>
            <p className="hold">CueCup holds your money until you confirm the order arrived.</p>
          </>
        ) : (
          <>
            {error ? (
              <p className="autherr" role="alert">
                {error}
              </p>
            ) : null}
            <button type="button" className="btn wait" disabled>
              Verify your phone first
            </button>
            <p className="hold">CueCup holds your money until you confirm the order arrived.</p>
          </>
        )}
      </aside>
    </div>
  );
}
