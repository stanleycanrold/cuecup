import { readRows } from "./accounts";

export type Application = {
  id: string;
  owner: string;
  phone: string;
  name: string;
  place: string;
  kinds: string[];
  status: "pending" | "approved" | "declined";
};

export function applications() {
  return readRows<Application[]>("shops.json", []);
}

export function approvedShop(owner?: string) {
  return owner && applications().find(item => item.owner === owner && item.status === "approved")?.name;
}

export function manager(request: Request) {
  const key = process.env.CUECUP_ORDERS_KEY;
  return !!key && request.headers.get("x-publish-key") === key;
}
