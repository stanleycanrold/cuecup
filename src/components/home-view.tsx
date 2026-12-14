"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { ClipButton, DealTile, PopularTile } from "@/components/product-bits";
import { CATS, discount, kes, PRODUCTS, searchHref } from "@/lib/catalog";

export function HomeView() {
  return (
    <>
      <div className="hero">
        <Link className="hmain" href="/product/0">
          <div className="ht">
            <span className="tag">Trending in Nairobi</span>
            <h1>
              Watch it.
              <br />
              Want it. <em>Get it</em>
              <br />
              in 1–3 days.
            </h1>
            <p>
              Short creator videos, real products and your money held until the order arrives. Pay with
              M-Pesa or cash on delivery.
            </p>
            <span className="btn">Shop headphones · {kes(PRODUCTS[0].price)}</span>
          </div>
          <img src={PRODUCTS[0].img} alt={PRODUCTS[0].name} />
        </Link>
        <div className="hside">
          {[6, 7].map((id) => (
            <Link key={id} className="hs" href={`/product/${id}`}>
              <img src={PRODUCTS[id].img} alt="" />
              <span>
                <b>{PRODUCTS[id].name}</b>
                {discount(PRODUCTS[id])} · {kes(PRODUCTS[id].price)}
              </span>
            </Link>
          ))}
        </div>
      </div>
      <div className="trust">
        <div>
          <b>
            <Icon name="shield" size={15} />
            Money held
          </b>
          <span>until your order arrives</span>
        </div>
        <div>
          <b>
            <Icon name="truck" size={15} />
            1–3 day delivery
          </b>
          <span>across Nairobi</span>
        </div>
        <div>
          <b>M-Pesa or cash</b>
          <span>pay on delivery too</span>
        </div>
      </div>
      <div className="cattiles">
        {(
          [
            ["Fashion", 1, "Fashion"],
            ["Beauty", 2, "Beauty"],
            ["Phone & audio", 0, "Phone & audio"],
            ["Bags", 3, "Bags"],
            ["Home", 4, "Home"],
            ["Fashion", 7, "Watches & more"],
          ] as const
        ).map(([category, id, label]) => (
          <Link key={label} className="ct" href={searchHref(category)}>
            <img src={PRODUCTS[id].img} alt="" />
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <section>
        <div className="sh">
          <h2>Watch & shop</h2>
        </div>
        <div className="rail watch">
          {[0, 2, 1, 5].map((id) => (
            <ClipButton
              key={id}
              productId={id}
              showPrice
              label={`Watch ${PRODUCTS[id].name} video by ${PRODUCTS[id].by}`}
            />
          ))}
        </div>
      </section>
      <section>
        <div className="sh">
          <h2>Deals today</h2>
          <span
            style={{
              background: "#c8331c",
              color: "#fff",
              borderRadius: 6,
              padding: "2px 7px",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            Ends 23:59
          </span>
          <Link href="/search">See all</Link>
        </div>
        <div className="rail deals">
          {PRODUCTS.filter((product) => product.was)
            .slice(0, 5)
            .map((product) => (
              <DealTile key={product.id} product={product} />
            ))}
        </div>
      </section>
      <section>
        <div className="sh">
          <h2>Popular in Nairobi</h2>
          <span className="hint">Point at a product to watch its video</span>
        </div>
        <div className="grid pop">
          {PRODUCTS.slice(0, 6).map((product) => (
            <PopularTile key={product.id} product={product} />
          ))}
        </div>
      </section>
      <div className="cta">
        <div>
          <b>Got followers? Earn 10–15% on every sale you drive.</b>
          <span>Share a link or post a short video on any product. Paid to your M-Pesa after delivery.</span>
        </div>
        <Link className="btn" href="/help">
          Start earning
        </Link>
      </div>
      <nav className="rail chips" style={{ paddingTop: 14 }}>
        {CATS.map((category) => (
          <Link key={category} className={`chip ${category === "All" ? "on" : ""}`} href={searchHref(category)}>
            {category}
          </Link>
        ))}
      </nav>
    </>
  );
}
