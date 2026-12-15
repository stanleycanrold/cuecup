"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Icon, PlayMark } from "@/components/icons";
import {
  arrivalWindow,
  CREATORS,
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
  const [pinned, setPinned] = useState(false);
  const [video, setVideo] = useState(0);
  const media = [
    { src: product.img, video: false, handle: "", id: "" },
    ...product.vids.map((id) => ({ src: CREATORS[id].img, video: true, handle: CREATORS[id].h, id })),
  ];
  const current = media[Math.min(mediaIndex, media.length - 1)];
  const colors = product.colors;
  const commission = Math.round(product.price * 0.12);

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
        if (index === 0) {
          setPlaying(false);
          setPinned(false);
        } else {
          setVideo(index - 1);
          setPlaying(true);
        }
        return;
      }
      if (gallery) {
        if (!playing) {
          window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            setVideo(Math.min(Math.max(mediaIndex - 1, 0), product.vids.length - 1));
            setPlaying(true);
          }, 350);
        }
        return;
      }
      if (playing && !pinned) setPlaying(false);
    }
    document.addEventListener("mouseover", onOver);
    return () => {
      document.removeEventListener("mouseover", onOver);
      window.clearTimeout(timer);
    };
  }, [mediaIndex, pinned, playing, product.vids.length]);

  const creator = CREATORS[product.vids[video] ?? product.vids[0]];
  const also = PRODUCTS.filter((item) => item.id !== product.id && item.vids.includes(product.vids[video]));

  return (
    <div className="page pdpg">
      <Link className="back" href="/">
        ← Back
      </Link>
      <div className="pdp">
        <div className="gal">
          <div className="gcard">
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
                <button type="button" className="vl" onClick={() => { setPlaying(true); setPinned(true); }}>
                  <PlayMark /> @{current.handle} · creator video · from {product.ts[video] || "0:00"}
                </button>
              </>
            ) : (
              <span className="vcnt">
                <PlayMark /> {product.vids.length} creator video{product.vids.length === 1 ? "" : "s"}
              </span>
            )}
            {playing ? (
              <div className="gmv">
                <img src={creator.img} alt={`Video by ${creator.h} showing ${product.name}`} />
                <button type="button" className="gmx" aria-label="Close video" onClick={() => { setPlaying(false); setPinned(false); }}>
                  ✕
                </button>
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
                  if (index === 0) {
                    setPlaying(false);
                    setPinned(false);
                  } else {
                    setVideo(index - 1);
                    setPlaying(true);
                    setPinned(true);
                  }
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
          <p className="soldby">
            <Link href="/search">Visit the {product.shop || "CueCup"} shop</Link>
            <span> · ✓ Verified</span>
          </p>
          <h1>{product.name}</h1>
          <div className="pp2">
            <b>{kes(product.price)}</b>
            {product.was ? <s>{kes(product.was)}</s> : null}
          </div>
          {colors ? (
            <>
              <div className="clab">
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
                    {item[0]}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {product.about ? (
            <>
              <h2>About this item</h2>
              <ul className="ab">
                {product.about.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
        <aside className="buy">
          <p>
            Delivery to <b>Nairobi</b>
          </p>
          <p>
            Arrives <b>{arrivalWindow()}</b>
          </p>
          <p className="stock">In stock</p>
          <label className="qpick">
            Quantity
            <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            className="btn"
            onClick={() => {
              addToCart(product.id, quantity);
              router.push("/checkout");
            }}
          >
            Buy now
          </Button>
          <Button
            type="button"
            className="btn ghost"
            onClick={(event) => {
              addToCart(product.id, quantity);
              event.currentTarget.textContent = "Added ✓";
            }}
          >
            Add to cart
          </Button>
          <p className="holdnote">
            Pay by M-Pesa or on delivery. CueCup holds your money until you confirm the order arrived.
          </p>
          <div className="earnbox">
            <p>
              <b>Creators:</b> earn <b>KES {commission.toLocaleString("en-KE")}</b> on every sale your video brings.
            </p>
            <div>
              <Button
                type="button"
                className="btn ghost"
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
              <Link className="btn post" href={`/post?link=${encodeURIComponent(`/product/${product.id}`)}`}>
                Post a video
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
