import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PRODUCTS, type Product } from "./catalog";

export const dataDir = process.env.CUECUP_DATA || ".cuecup";
const file = join(dataDir, "catalog.json");

export function readCatalog(): Product[] {
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : structuredClone(PRODUCTS);
}

// One Node process in Compose. Keep read/modify/rename synchronous.
export function saveProduct(change: (products: Product[]) => Product) {
  mkdirSync(dataDir, { recursive: true });
  const products = readCatalog();
  const product = change(products);
  products[product.id] = product;
  writeFileSync(file + ".tmp", JSON.stringify(products));
  renameSync(file + ".tmp", file);
  return product;
}

export function authorized(request: Request) {
  const key = process.env.CUECUP_PUBLISH_KEY;
  return !!key && request.headers.get("x-publish-key") === key;
}
