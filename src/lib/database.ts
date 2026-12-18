import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PRODUCTS, type Product } from "./catalog";

/**
 * File-backed catalog for the single Node process behind Cloudflare Tunnel.
 * An absent catalog starts from built-in data. Once saved, the JSON file on
 * the persistent volume is authoritative. This module must not be bundled
 * into an asset-only Worker, because reads and writes require Node's file system.
 */
export const dataDir = process.env.CUECUP_DATA || ".cuecup";
const file = join(dataDir, "catalog.json");

function storedCatalog(): Product[] {
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : structuredClone(PRODUCTS);
}

// Resolve legacy embed URLs at request time without changing saved links.
export function readCatalog(): Product[] {
  const host = process.env.BUNNY_STREAM_HOST;
  const products = storedCatalog();
  for (const product of products) {
    for (const clip of [product.clip, ...(product.previousClips ?? [])]) {
      const guid = clip?.url.match(/^https:\/\/iframe\.mediadelivery\.net\/embed\/\d+\/([a-f0-9-]{36})\?/i)?.[1];
      if (clip && guid && host) clip.stream = "https://" + host + "/" + guid + "/playlist.m3u8";
    }
  }
  return products;
}

// One Node process in Compose. Keep read/modify/rename synchronous: atomic
// replacement prevents partial reads, but is not a cross-process write lock.
export function saveProduct(change: (products: Product[]) => Product) {
  mkdirSync(dataDir, { recursive: true });
  const products = storedCatalog();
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
