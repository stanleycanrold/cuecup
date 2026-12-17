"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";

const KINDS = ["Electronics", "Fashion", "Beauty", "Home", "Other"] as const;

export function OpenShopView() {
  const { user } = useStore();
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const [kinds, setKinds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [approved, setApproved] = useState("");
  useEffect(() => {
    if (!user) return;
    fetch("/api/shops").then(r => r.ok ? r.json() : null).then(item => {
      if (item?.status === "pending") setSent(true);
      if (item?.status === "approved") setApproved(item.name);
      if (item?.status === "declined") setError("Your last application was declined. You can submit updated details.");
    }).catch(() => setError("Unable to load your application."));
  }, [user]);
  if (approved) return <main className="page publisher">
    <h1>{approved}</h1>
    <Link className="btn" href="/shop/products">Add a product</Link>
    <Link className="btn ghost" href="/shop/orders">Manage orders</Link>
  </main>;

  if (sent) {
    return (
      <div className="page sellpg">
        <section className="sellcard selldone">
          <h1>Application received</h1>
          <p>Your application is awaiting review. Check this page for updates.</p>
          <Link className="btn ghost" href="/">
            Back to shopping
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="page sellpg">
      <form
        className="sellcard"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!name.trim()) {
            setError("Enter your shop name.");
            return;
          }
          if (!kinds.length) {
            setError("Choose what you sell.");
            return;
          }
          if (!place.trim()) {
            setError("Enter where your shop is.");
            return;
          }
          setError("");
          setBusy(true);
          try {
            const res = await fetch("/api/shops", { method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name, place, kinds }) });
            if (!res.ok) setError((await res.json()).error);
            else setSent(true);
          } catch {
            setError("Could not send your application. Please retry.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <h1>Open your shop</h1>
        <Link className="textlink" href="/shop/products">Already selling? Add a product</Link> <Link className="textlink" href="/shop/orders">Manage orders</Link>
        <p className="lead">Get more sales</p>
        <label htmlFor="shop-name">Shop name</label>
        <input
          className="f"
          id="shop-name"
          placeholder="e.g. Gadget Hub KE"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
        />
        <p className="ask">What do you sell?</p>
        <div className="kinds">
          {KINDS.map((kind) => {
            const on = kinds.includes(kind);
            return (
              <button
                key={kind}
                type="button"
                className={on ? "on" : ""}
                aria-pressed={on}
                onClick={() => {
                  setKinds((current) => (current.includes(kind) ? current.filter((item) => item !== kind) : [...current, kind]));
                  setError("");
                }}
              >
                {kind}
              </button>
            );
          })}
        </div>
        <label htmlFor="shop-place">Where is your shop?</label>
        <input
          className="f"
          id="shop-place"
          placeholder="e.g. Ngara, Nairobi"
          value={place}
          onChange={(event) => {
            setPlace(event.target.value);
            setError("");
          }}
        />
        {error ? (
          <p className="autherr" role="alert">
            {error}
          </p>
        ) : null}
        {user ? <button type="submit" className="btn" disabled={busy}>
          {busy ? "Submitting..." : "Apply now"}
        </button> : <Link className="btn" href="/signin?next=shop">Sign in to apply</Link>}
        <p className="fine">
          By applying, you agree to CueCup&apos;s <Link href="/help">Seller terms</Link>.
        </p>
      </form>
    </div>
  );
}
