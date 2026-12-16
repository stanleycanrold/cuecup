export const stages = ["Order placed", "Packed", "On the way", "Delivered", "Marked paid"];
export type Ticket = { id: string; stage: number; total: number; summary: string };
