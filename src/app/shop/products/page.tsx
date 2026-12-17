"use client";

import { useEffect, useState } from "react";
import { CATS } from "@/lib/catalog";
import { publish } from "@/lib/publish";

export default function ProductsPage() {
  const [seller, setSeller] = useState("");
  useEffect(() => {
    fetch("/api/shops").then(r => r.ok ? r.json() : null).then(item => {
      if (item?.status === "approved") setSeller(item.name);
    }).catch(() => {});
  }, []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <main className="page">
    <form className="publisher" onSubmit={async event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      setBusy(true);
      setError("");
      try {
        const id = await publish(form, String(form.get("code") || ""));
        window.location.assign("/product/" + id);
      } catch (err) {
        setError((err as Error).message);
        setBusy(false);
      }
    }}>
      <h1>Add a product</h1>
      {seller ? <b>{seller}</b> : <label>Shop name<input name="shop" required maxLength={60} /></label>}
      <label>Product name<input name="name" required maxLength={120} /></label>
      <label>Category<select name="cat">{CATS.slice(1).map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Price (KES)<input name="price" type="number" min="1" max="10000000" required /></label>
      <label>Nairobi delivery per order for this shop (KES)<input name="delivery" type="number" min="0" max="10000" defaultValue="0" required /></label>
      <label>Description<input name="about" maxLength={500} /></label>
      <label>Product photo (up to 8 MB)<input type="file" name="file" accept="image/jpeg,image/png,image/webp" required /></label>
      {!seller && <label>Publishing code<input name="code" type="password" required /></label>}
      {error && <p role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Uploading..." : "Publish product"}</button>
    </form>
  </main>;
}
