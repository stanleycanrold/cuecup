"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { DealTile } from "@/components/product-bits";
import { CATS, PRODUCTS, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";

const SORTS = [
  ["bought", "Most bought"],
  ["lo", "Price: low to high"],
  ["hi", "Price: high to low"],
  ["new", "Newest"],
] as const;

function boughtCount(product: Product) {
  const match = /^(\d+)/.exec(product.bought);
  return match ? Number(match[1]) : 0;
}

export function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const { query } = useStore();
  const category = params.get("cat") || "All";
  const requested = params.get("sort") || "bought";
  const sort = SORTS.some(([value]) => value === requested) ? requested : "bought";
  const urlQuery = params.get("q") || "";

  const activeQuery = query || urlQuery;

  let list = PRODUCTS.filter((product) => {
    const inCategory =
      category === "All" || (category === "Deals" ? product.was > 0 : product.cat === category);
    return inCategory && product.name.toLowerCase().includes(activeQuery.toLowerCase());
  });
  if (sort === "lo") list = [...list].sort((a, b) => a.price - b.price);
  else if (sort === "hi") list = [...list].sort((a, b) => b.price - a.price);
  else if (sort === "new") list = [...list].sort((a, b) => b.id - a.id);
  else list = [...list].sort((a, b) => boughtCount(b) - boughtCount(a) || a.id - b.id);

  function setCategory(next: string) {
    const nextParams = new URLSearchParams(params.toString());
    if (next === "All") nextParams.delete("cat");
    else nextParams.set("cat", next);
    const suffix = nextParams.toString();
    router.push(suffix ? `/search?${suffix}` : "/search");
  }

  function setSort(next: string) {
    const nextParams = new URLSearchParams(params.toString());
    if (next === "bought") nextParams.delete("sort");
    else nextParams.set("sort", next);
    const suffix = nextParams.toString();
    router.push(suffix ? `/search?${suffix}` : "/search");
  }

  return (
    <>
      <div className="shop">
        <aside className="side">
          <h3>Category</h3>
          {CATS.map((item) => (
            <button
              key={item}
              type="button"
              className={item === category ? "on" : ""}
              onClick={() => setCategory(item)}
            >
              <span>{item === "All" ? "All categories" : item}</span>
              <em>{item === "All" ? PRODUCTS.length : PRODUCTS.filter((product) => product.cat === item).length}</em>
            </button>
          ))}
          <h3 style={{ marginTop: 18 }}>Delivery</h3>
          <p>1–3 days across Nairobi. Pay by M-Pesa or on delivery.</p>
        </aside>
        <section style={{ marginTop: 16 }}>
          <div className="sh">
            <h2>
              {list.length} product{list.length === 1 ? "" : "s"}
            </h2>
            <label className="sortby">
              Sort by
              <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}>
                {SORTS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {list.length ? (
            <div className="grid">
              {list.map((product) => (
                <DealTile key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty">Nothing matches that yet. Try another word.</div>
          )}
        </section>
      </div>
    </>
  );
}
