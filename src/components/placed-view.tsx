"use client";

import { MobileReceipt } from "@/components/mobile-orders";
import Link from "next/link";
import { useStore } from "@/lib/store";

export function PlacedView() {
  const { ready, order } = useStore();
  if (!ready) return <div className="empty">Loading order...</div>;
  if (!order) return <div className="empty">No orders yet. <Link href="/">Keep shopping</Link></div>;
  return <div className="order-receipt"><MobileReceipt order={order} /></div>;
}
