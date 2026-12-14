"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Icon, PlayMark } from "@/components/icons";
import { ClipButton, DealTile } from "@/components/product-bits";
import {
  arrivalWindow,
  CREATORS,
  discount,
  HEADPHONE_COLORS,
  kes,
  PRODUCTS,
  VIDEO_TITLES,
  type Product,
} from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function ProductView({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, soundOn, toggleSound } = useStore();
  const [mediaIndex, setMediaIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState(0);
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [video, setVideo] = useState(0);
  const media = [
    ...product.vids.map((id) => ({ src: CREATORS[id].img, video: true, handle: CREATORS[id].h, id })),
    { src: product.img, video: false, handle: "", id: "" },
  ];
  const current = media[Math.min(mediaIndex, media.length - 1)];
  const related = PRODUCTS.filter((item) => item.id !== product.id)
    .sort((a, b) => Number(b.cat === product.cat) - Number(a.cat === product.cat))
    .slice(0, 4);
  const colors = product.id === 0 ? HEADPHONE_COLORS : null;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
    let timer = 0;
    function onOver(event: MouseEvent) {
      if (!mediaQuery.matches) return;
      const target = event.target as HTMLElement;
      const thumb = target.closest<HTMLElement>(".th [data-pm]");
      const gallery = target.closest(".gm");
      if (thumb) {
        const index = Number(thumb.dataset.pm);
        setMediaIndex(index);
        if (index < product.vids.length) {
          setVideo(index);
          setPlaying(true);
        } else {
          setPlaying(false);
        }
        return;
      }
      if (gallery) {
        if (!playing) {
          window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            setVideo(Math.min(mediaIndex, product.vids.length - 1));
            setPlaying(true);
          }, 350);
        }
        return;
      }
      if (playing) setPlaying(false);
    }
    document.addEventListener("mouseover", onOver);
    return () => {
      document.removeEventListener("mouseover", onOver);
      window.clearTimeout(timer);
    };
  }, [mediaIndex, playing, product.vids.length]);

  const creator = CREATORS[product.vids[video] ?? product.vids[0]];
  const also = PRODUCTS.filter((item) => item.id !== product.id && item.vids.includes(product.vids[video]));

  return (
    <div className="page pdpg">
      <Link className="back" href="/">
        ← Back
      </Link>
      <div className="pdp">
        <div className="gal">
          <div className={`gm${playing ? "" : ""}`}>
            <img
              className="big"
              src={current.src}
              alt={current.video ? `Creator video by ${current.handle}` : product.name}
            />
            {current.video ? (
              <>
                <span className="vo">
                  <i />
                </span>
                <span className="vl">
                  <PlayMark /> @{current.handle} · creator video · from {product.ts[mediaIndex] || "0:00"}
                </span>
              </>
            ) : null}
            <span className="gmh">
              <i className="sp" />
              <PlayMark /> Hover to watch
            </span>
            {playing ? (
              <div className="gmv">
                <img src={creator.img} alt={`Video by ${creator.h} showing ${product.name}`} />
                <div className="gmb">
                  {product.vids.map((_, index) => (
                    <span key={index}>
                      <i
                        className={index === video ? "run" : index < video ? "done" : ""}
                        onAnimationEnd={() => setVideo((currentVideo) => (currentVideo + 1) % product.vids.length)}
                      />
                    </span>
                  ))}
                </div>
                <button type="button" className="hvs" onClick={() => toggleSound()}>
                  <Icon name={soundOn ? "on" : "off"} size={14} />
                  {soundOn ? " Sound on" : " Sound off"}
                </button>
                {product.vids.length > 1 ? (
                  <>
                    <button
                      type="button"
                      className="hvz l"
                      aria-label="Previous video"
                      onClick={() => setVideo((currentVideo) => (currentVideo - 1 + product.vids.length) % product.vids.length)}
                    />
                    <button
                      type="button"
                      className="hvz r"
                      aria-label="Next video"
                      onClick={() => setVideo((currentVideo) => (currentVideo + 1) % product.vids.length)}
                    />
                  </>
                ) : null}
                <div className="gmw">
                  <span className="gmc">
                    <img className="av" src={creator.img} alt="" />
                    <span style={{ flex: 1 }}>
                      <b>@{creator.h}</b> · “{VIDEO_TITLES[product.vids[video]]}”
                    </span>
                    <small>
                      video {video + 1} of {product.vids.length} · from {product.ts[video]}
                    </small>
                  </span>
                  {also.length ? (
                    <div className="gma">
                      {also.map((item) => (
                        <Link key={item.id} href={`/product/${item.id}`}>
                          <img src={item.img} alt="" />
                          <span>
                            {item.name.split(",")[0]}
                            <b>{kes(item.price)}</b>
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
          <div className="rail th">
            {media.map((item, index) => (
              <button
                key={`${item.src}-${index}`}
                type="button"
                data-pm={index}
                className={index === mediaIndex ? "on" : ""}
                aria-label={item.video ? `Creator video by ${item.handle}` : "Product photo"}
                onClick={() => {
                  setMediaIndex(index);
                  setPlaying(false);
                }}
              >
                <img src={item.src} alt="" />
                {item.video ? (
                  <em>
                    <PlayMark />
                  </em>
                ) : null}
              </button>
            ))}
          </div>
        </div>
        <div className="pinfo">
          <span className="tagc" style={{ textTransform: "none", letterSpacing: 0 }}>
            Sold by {product.shop || "a CueCup shop"} · <b style={{ color: "#1d7a46" }}>✓ Verified shop</b>
          </span>
          <h1>{product.name}</h1>
          <p className="mt">
            {product.bought} · <PlayMark /> seen in {product.vids.length} creator video
            {product.vids.length > 1 ? "s" : ""}
          </p>
          <div className="pp2">
            {product.was ? <span className="off2">{discount(product)}</span> : null}
            <b>{kes(product.price)}</b>
            {product.was ? <s>{kes(product.was)}</s> : null}
          </div>
          {colors ? (
            <>
              <div style={{ fontSize: 13 }}>
                Colour: <b>{colors[color][0]}</b>
              </div>
              <div className="sw">
                {colors.map((item, index) => (
                  <button
                    key={item[0]}
                    type="button"
                    className={index === color ? "on" : ""}
                    onClick={() => setColor(index)}
                  >
                    <i style={{ background: item[1] }} />
                    {item[0]}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          <div className="info">
            <div>
              <Icon name="truck" size={22} />
              <span>
                Delivery to <b>Nairobi</b> · arrives <b>{arrivalWindow()}</b>
                <br />
                <small>KES 200 delivery · free over KES 3,000</small>
              </span>
            </div>
            <div>
              <Icon name="shield" size={22} />
              <span>
                <b>CueCup holds your money</b> until you confirm the order arrived. Wrong item? Full refund.
              </span>
            </div>
            <div className="qrow">
              <span>Quantity</span>
              <span className="qty">
                <Button type="button" className="qty-btn" aria-label="Less" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
                  −
                </Button>
                <b>{quantity}</b>
                <Button type="button" className="qty-btn" aria-label="More" onClick={() => setQuantity((value) => Math.min(5, value + 1))}>
                  +
                </Button>
              </span>
              <em>In stock</em>
            </div>
          </div>
          <Link className="wa" href="/help">
            <b>Questions? Order on WhatsApp</b>
            <small>The CueCup team answers and places the order for you</small>
          </Link>
          {product.about ? (
            <>
              <h2 style={{ fontSize: 18, margin: "18px 0 0" }}>About this item</h2>
              <ul className="ab">
                {product.about.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
        <aside className="buy">
          <div className="bt">
            <small style={{ color: "#5f5f5f" }}>{quantity} × total</small>
            <b className="pr" style={{ fontSize: 22 }}>
              {kes(product.price * quantity)}
            </b>
          </div>
          <Button
            type="button"
            className="btn"
            onClick={(event) => {
              addToCart(product.id, quantity);
              event.currentTarget.textContent = "Added ✓";
            }}
          >
            Add to cart
          </Button>
          <Button
            type="button"
            className="btn ghost"
            onClick={() => {
              addToCart(product.id, quantity);
              router.push("/checkout");
            }}
          >
            Buy now
          </Button>
        </aside>
      </div>
      <h2 className="relh">Creators who tried it</h2>
      <div className="rail rl">
        {product.vids.map((id, index) => (
          <ClipButton
            key={id}
            productId={product.id}
            video={index}
            label={`Watch ${CREATORS[id].h} video`}
          />
        ))}
      </div>
      <div className="earn">
        <span>
          <b>Earn KES {Math.round(product.price * 0.12).toLocaleString("en-KE")} per sale</b>
          <br />
          <small style={{ color: "#cccccc" }}>Copy this product&apos;s link, then post your video.</small>
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          <Button
            type="button"
            className="btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
              } catch {
                /* clipboard may be blocked */
              }
              setCopied(true);
            }}
          >
            {copied ? "✓ Link copied" : "Copy link"}
          </Button>
          <Link className="btn ghost" href="/help">
            Post a video
          </Link>
        </div>
      </div>
      <h2 className="relh">More like this</h2>
      <div className="grid rel">
        {related.map((item) => (
          <DealTile key={item.id} product={item} />
        ))}
      </div>
    </div>
  );
}
