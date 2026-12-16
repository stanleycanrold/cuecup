"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { ClipButton, DealTile, PopularTile } from "@/components/product-bits";
import { PRODUCTS as seed } from "@/lib/catalog";
import { useStore } from "@/lib/store";

const samples = [
  { id: 0, title: "Headphones" },
  { id: 2, title: "Rose serum" },
  { id: 1, title: "Sneakers" },
  { id: 5, title: "Body oil" },
];

export function HomeView() {
  const { products: PRODUCTS } = useStore();
  const { openPeek } = useStore();
  const WATCH = [...PRODUCTS.filter(p => p.clip).reverse().map(p => ({ id: p.id, title: p.name })), ...samples.filter(p => !PRODUCTS[p.id].clip)];
  const deals = [6, 7, 8, 0, 1].map((id) => PRODUCTS[id]).filter((product) => product?.was);

  return (
    <>
      <div className="mobi">

      <div className="trust">
        <div>
          <b>
            <Icon name="shield" size={15} />
            Pay on delivery
          </b>
          <span>when your order arrives</span>
        </div>
        <div>
          <b>
            <Icon name="truck" size={15} />
            1–3 day delivery
          </b>
          <span>across Nairobi</span>
        </div>
        <div>
          <b>
            <Icon name="chat" size={15} />
            M-Pesa or cash
          </b>
          <span>pay on delivery too</span>
        </div>
      </div>
      <section>
        <div className="sh">
          <h2>Watch & shop</h2>
          <button type="button" className="feed" onClick={() => openPeek(WATCH[0].id)}>
            Open feed
          </button>
        </div>
        <div className="rail watch">
          {WATCH.map((item) => (
            <ClipButton
              key={item.id}
              productId={item.id}
              showPrice
              title={item.title}
              label={`Watch ${PRODUCTS[item.id].name} video by ${PRODUCTS[item.id].by}`}
            />
          ))}
        </div>
      </section>
      <section>
        <div className="sh">
          <h2>Deals today</h2>
          <span className="ends">Ends 23:59</span>
          <Link href="/search">See all</Link>
        </div>
        <div className="rail deals">
          {deals.map((product) => (
            <DealTile key={product.id} product={product} />
          ))}
        </div>
      </section>
      </div>
      <section className="popsec">
        <div className="sh">
          <h2>Popular in Nairobi</h2>
        </div>
        <p className="popnote">
          The product in the middle of the screen plays a short muted preview. Tap any product: its video pops up over
          the list.
        </p>
        <div className="grid pop">
          {[...PRODUCTS.slice(seed.length).reverse(), ...PRODUCTS.slice(0, 6)].map((product) => (
            <PopularTile key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
