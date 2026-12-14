"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DealTile } from "@/components/product-bits";
import { CATS, PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/lib/store";

const SORTS = [
  ["feat", "Featured"],
  ["lo", "Price: low to high"],
  ["hi", "Price: high to low"],
] as const;

export function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const { query } = useStore();
  const category = params.get("cat") || "All";
  const sort = params.get("sort") || "feat";
  const urlQuery = params.get("q") || "";

  const activeQuery = query || urlQuery;

  let list = PRODUCTS.filter((product) => {
    const inCategory =
      category === "All" || (category === "Deals" ? product.was > 0 : product.cat === category);
    return inCategory && product.name.toLowerCase().includes(activeQuery.toLowerCase());
  });
  if (sort === "lo") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "hi") list = [...list].sort((a, b) => b.price - a.price);

  function setCategory(next: string) {
    const nextParams = new URLSearchParams(params.toString());
    if (next === "All") nextParams.delete("cat");
    else nextParams.set("cat", next);
    const suffix = nextParams.toString();
    router.push(suffix ? `/search?${suffix}` : "/search");
  }

  function setSort(next: string) {
    const nextParams = new URLSearchParams(params.toString());
    if (next === "feat") nextParams.delete("sort");
    else nextParams.set("sort", next);
    const suffix = nextParams.toString();
    router.push(suffix ? `/search?${suffix}` : "/search");
  }

  return (
    <>
      <nav className="rail chips" style={{ paddingTop: 14 }}>
        {CATS.map((item) => (
          <button
            key={item}
            type="button"
            className={`chip ${item === category ? "on" : ""}`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </nav>
      <div className="shop">
        <aside className="side">
          <h3>Categories</h3>
          {CATS.map((item) => (
            <button
              key={item}
              type="button"
              className={item === category ? "on" : ""}
              onClick={() => setCategory(item)}
            >
              <span>{item}</span>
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
            <Select value={sort} onValueChange={(value) => setSort(String(value))}>
              <SelectTrigger aria-label="Sort products" className="sort-trigger">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
