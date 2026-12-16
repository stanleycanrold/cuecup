"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/icons";
import { CATS, kes } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function SearchBox({ variant }: { variant: "header" | "page" }) {
  const { products: PRODUCTS } = useStore();
  const { query, setQuery } = useStore();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlQuery = searchParams.get("q") || "";
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [box, setBox] = useState({ left: 8, top: 0, width: 300 });

  const category = searchParams.get("cat") || "All";
  const params = new URLSearchParams();
  if (category !== "All") params.set("cat", category);
  if (query.trim() || urlQuery) params.set("q", query.trim() || urlQuery);
  const results = "/search?" + params.toString();
  const matches = PRODUCTS.filter(p => category === "All" || p.cat === category).filter(
    (product) =>
      product.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      product.cat.toLowerCase().includes(query.trim().toLowerCase()),
  ).slice(0, 5);

  const onSearchPage = pathname === "/search";

  function place() {
    const label = inputRef.current?.closest(".search");
    if (!label) return;
    const rect = label.getBoundingClientRect();
    setBox({
      left: Math.max(8, rect.left),
      top: rect.bottom + 6,
      width: Math.min(Math.max(rect.width, 300), window.innerWidth - 16),
    });
  }

  function show() {
    if (!query.trim() || onSearchPage) {
      setOpen(false);
      return;
    }
    place();
    setOpen(true);
    setActive(-1);
  }

  useEffect(() => {
    if (!open) return;
    const hide = () => setOpen(false);
    window.addEventListener("resize", hide);
    return () => window.removeEventListener("resize", hide);
  }, [open]);

  const options = [
    ...matches.map((product) => ({ href: `/product/${product.id}`, all: false, product })),
    ...(matches.length
      ? [{ href: results, all: true, product: null }]
      : []),
  ];

  return (
    <>
      <div className="search">
        <select aria-label="Search category" className="search-category" value={category}
          onChange={event => {
            if (event.target.value === "All") params.delete("cat");
            else params.set("cat", event.target.value);
            setOpen(false);
            router.push("/search?" + params.toString());
          }}>
          {CATS.map(cat => <option key={cat}>{cat}</option>)}
        </select>
        {variant === "header" && !onSearchPage && <span className="home-search-icon"><Icon name="search" size={18} /></span>}
        {variant === "page" || onSearchPage ? (
          <span>
            <Icon name="search" size={18} />
          </span>
        ) : null}
        <Input
          ref={inputRef}
          id={variant === "header" ? "q" : "qm"}
          role="combobox"
          aria-controls="sg"
          aria-expanded={open}
          aria-autocomplete="list"
          autoComplete="off"
          value={query || (onSearchPage ? urlQuery : "")}
          placeholder={onSearchPage ? "Search products" : "Search bags, sneakers, skincare…"}
          aria-label="Search products"
          onChange={(event) => {
            setQuery(event.target.value);
            if (onSearchPage) {
              const next = new URLSearchParams(window.location.search);
              if (event.target.value.trim()) next.set("q", event.target.value);
              else next.delete("q");
              const suffix = next.toString();
              router.replace(suffix ? `/search?${suffix}` : "/search");
            } else {
              window.requestAnimationFrame(show);
            }
          }}
          onFocus={() => {
            if (query.trim() && !onSearchPage) show();
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              if (!options.length) return;
              event.preventDefault();
              setOpen(true);
              setActive((current) => {
                const next = event.key === "ArrowDown" ? current + 1 : current - 1;
                return (next + options.length) % options.length;
              });
            } else if (event.key === "Enter") {
              event.preventDefault();
              if (open && active >= 0) {
                const choice = options[active];
                if (!choice.all) setQuery("");
                setOpen(false);
                router.push(choice.href);
                return;
              }
              setOpen(false);
              router.push(results);
            } else if (event.key === "Escape") {
              setOpen(false);
            }
          }}
        />
        {variant === "header" ? (
          <a className="sb" href={results} aria-label="Search">
            <Icon name="search" />
          </a>
        ) : null}
      </div>
      {open ? (
        <div
          id="sg"
          role="listbox"
          style={{ left: box.left, top: box.top, width: box.width }}
        >
          {matches.length ? (
            <>
              {matches.map((product, index) => (
                <a
                  key={product.id}
                  role="option"
                  id={`sg${index}`}
                  href={`/product/${product.id}`}
                  className={active === index ? "on" : ""}
                  aria-selected={active === index}
                  onClick={() => setQuery("")}
                >
                  <img src={product.img} alt="" />
                  <span>
                    {product.name}
                    <b>{kes(product.price)}</b>
                  </span>
                </a>
              ))}
              <a
                role="option"
                className={`all${active === matches.length ? " on" : ""}`}
                aria-selected={active === matches.length}
                id="sgall"
                href={results}
              >
                See all results for “{query.trim()}”
              </a>
            </>
          ) : (
            <div className="none">No matches yet. Try another word.</div>
          )}
        </div>
      ) : null}
    </>
  );
}
