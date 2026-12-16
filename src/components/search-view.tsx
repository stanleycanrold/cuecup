"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PlayMark } from "@/components/icons";
import { DealTile } from "@/components/product-bits";
import { CATS, kes, type Product } from "@/lib/catalog";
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
  const { products: PRODUCTS } = useStore();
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
          <nav className="rail chips findcats">
            {CATS.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip${item === category ? " on" : ""}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </nav>
          <div className="findbar">
            <p>
              {list.length} product{list.length === 1 ? "" : "s"} · {category === "All" ? "All categories" : category}
            </p>
            <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="bought">Popular</option>
              <option value="lo">Price: low to high</option>
              <option value="hi">Price: high to low</option>
              <option value="new">Newest</option>
            </select>
          </div>
          {list.length ? (
            <>
              <div className="grid">
                {list.map((product) => (
                  <DealTile key={product.id} product={product} />
                ))}
              </div>
              <div className="findlist">
                {list.map((product) => (
                  <Link key={product.id} className="findrow" href={`/product/${product.id}`}>
                    <span className="ph">
                      <img src={product.img} alt="" />
                      <span className="v">
                        <PlayMark />
                        {product.clip ? 1 : product.vids.length}
                      </span>
                    </span>
                    <span className="meta">
                      <span className="n">{product.name}</span>
                      <span className="gotn">{product.bought.replace(" this month", "")}</span>
                      <span>
                        <b>{kes(product.price)}</b>
                        {product.was ? <s>{kes(product.was)}</s> : null}
                      </span>
                      <span className="when">Delivery tomorrow</span>
                    </span>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="empty">Nothing matches that yet. Try another word.</div>
          )}
        </section>
      </div>
    </>
  );
}
