export const stages = ["Order placed", "Packed", "On the way", "Delivered", "Marked paid"];
export type Shipping = { name: string; phone: string; addr: string; note: string; pay: "Cash" | "M-Pesa" };
export type Ticket = { id: string; stage: number; total: number; summary: string; shipping?: Shipping; created?: string };
