"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { kes } from "@/lib/catalog";
import { useStore } from "@/lib/store";

type Credit = { id: number; amount: number; paid: boolean };

export function Earnings() {
  const { user, products } = useStore();
  const [credits, setCredits] = useState<Credit[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    fetch("/api/orders?earnings", { cache: "no-store", signal: controller.signal })
      .then(async r => {
        if (!r.ok) throw Error();
        setCredits(await r.json());
      }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [user]);
  if (!user) return <Link href="/signin">Sign in to view earnings</Link>;
  if (error) return <p role="alert">Could not load earnings. Please refresh.</p>;
  if (!credits) return <p>Loading earnings...</p>;
  const total = (paid: boolean) => credits.filter(c => c.paid === paid).reduce((sum, c) => sum + c.amount, 0);
  return <div className="creator-summary">
    <p>Confirmed <b>{kes(total(true))}</b></p>
    <p>Pending <b>{kes(total(false))}</b></p>
    <small>Estimated commission on referred sales. Buyers confirm payment on delivery. No payouts are issued in this demo.</small>
    {credits.map((c, index) => <p key={index}>
      <Link href={"/product/" + c.id}>{products[c.id]?.name}</Link> · {kes(c.amount)} · {c.paid ? "Confirmed" : "Pending"}
    </p>)}
    <Link className="textlink" href="/search">Choose a product to share</Link>
  </div>;
}
