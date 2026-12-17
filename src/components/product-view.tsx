"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { writePersist } from "@/lib/persist";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Icon, PlayMark } from "@/components/icons";
import { ClipPlayer } from "./clip-player";
import { DealTile } from "@/components/product-bits";
import {
  discount,
  CREATORS,
  kes,
  VIDEO_TITLES,
  type Product,
} from "@/lib/catalog";
import { useMobileLayout } from "@/lib/use-mobile-layout";
import { useStore } from "@/lib/store";

export function ProductView({ product, arrival }: { product: Product; arrival: string }) {
  const { products: PRODUCTS, peek } = useStore();
  const router = useRouter();
  const { user, showToast } = useStore();
  const referral = useSearchParams().get("ref");
  useEffect(() => {
    if (referral && referral !== user?.id && /^[a-f0-9-]{36}$/.test(referral)) {
      writePersist("cc-ref-" + product.id, referral);
    }
  }, [referral, user, product.id]);
  const { cart, addToCart, soundOn, toggleSound } = useStore();
  const [mediaIndex, setMediaIndex] = useState<number | null>(null);
  // A streamed product page may hydrate after the outer store has read localStorage.
  const small = useMobileLayout();
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState(0);
  const [copied, setCopied] = useState(false);
  const dismissed = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [video, setVideo] = useState(0);
  const uploads = product.clip ? [product.clip, ...(product.previousClips ?? [])] : [];
  const videos = uploads.length ? uploads.map(clip => ({
    src: clip.stream?.replace("/playlist.m3u8", "/thumbnail.jpg") || product.img,
    handle: clip.by || product.by,
  })) : product.vids.map(id => ({ src: CREATORS[id].img, handle: CREATORS[id].h }));
  const media = [{ src: product.img, handle: "", video: false }, ...videos.map(item => ({ ...item, video: true }))];
  const selected = Math.min(mediaIndex ?? (small ? 1 : 0), media.length - 1);
  const current = media[selected];
  const activeClip = uploads[video];
  const inline = small && current.video && activeClip;
  const colors = product.colors;
  const commission = Math.round(product.price * 0.12);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
    let timer = 0;
    function onOver(event: MouseEvent) {
      if (!mediaQuery.matches || !videos.length) return;
      window.clearTimeout(timer);
      const target = event.target as HTMLElement;
      const thumb = target.closest<HTMLElement>(".th [data-pm]");
      const gallery = target.closest(".gm");
      if (!gallery) dismissed.current = false;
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
        if (!playing && !dismissed.current) {
          window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            setVideo(Math.min(Math.max(selected - 1, 0), videos.length - 1));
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
  }, [selected, pinned, playing, videos.length]);

  const creator = CREATORS[product.vids[video] ?? product.vids[0]];

  return (
    <div className="page pdpg">
      <Link className="back" href="/">
        ← Back
      </Link>
      <div className="pdp">
        <div className="gal">
          <nav className="photo-tools">
            <Link href="/" aria-label="Back to home">‹</Link>
            <Link href="/cart" aria-label="Cart"><Icon name="cart" size={20} /></Link>
          </nav>
          <div className="gcard">
          <div className="gm" onMouseLeave={() => { dismissed.current = false; }}>
            {inline ? <div className="gallery-inline">
              <ClipPlayer product={{ ...product, clip: activeClip, by: current.handle }} active={!peek.open} />
            </div> : <>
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
              <span className="vcnt" hidden={!videos.length}>
                <PlayMark /> {videos.length} creator video{videos.length === 1 ? "" : "s"}
              </span>
            )}
            </>}
            {playing && activeClip && !small ? (
              <div className="gmv">
                <ClipPlayer product={{ ...product, clip: activeClip, by: activeClip.by || product.by }} active={!peek.open} />
                <button type="button" className="gmx" aria-label="Close video" onClick={() => {
                  dismissed.current = true;
                  setPlaying(false);
                  setPinned(false);
                  setMediaIndex(0);
                }}>{"\u2715"}</button>
              </div>
            ) : playing && !activeClip && creator ? (
              <div className="gmv">
                <img src={creator.img} alt={`Video by ${creator.h} showing ${product.name}`} />
                <button type="button" className="gmx" aria-label="Close video" onClick={() => { dismissed.current = true; setPlaying(false); setPinned(false); }}>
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
                className={index === selected ? "on" : ""}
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
            <Link href="/search">Sold by {product.shop || "CueCup"}</Link>

          </p>
          <h1>{product.name}</h1>
          <div className="pp2">
            {small && product.was > 0 && <strong className="saving">{discount(product)}</strong>}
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
                    {small && <i style={{ background: item[1] }} />}{item[0]}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {small && <>
            <div className="delivery-panel">
              <p><Icon name="truck" /> Delivery to Nairobi · {arrival}</p>
              <p><Icon name="shield" /> Confirm payment after delivery.</p>
              <div className="row">
                Quantity
                <button disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)} aria-label="Decrease quantity">−</button>
                {quantity}
                <button disabled={quantity === 5} onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity">+</button>
                <b>In stock</b>
              </div>
            </div>
            <Link className="order-help" href="/help">Questions? Get help ›</Link>
          </>}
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
          {small && videos.length > 0 && <>
            <h2>Creators who tried it</h2>
            <div className="rail creator-row">
              {videos.map((item, index) => (
                <button key={index} onClick={() => {
                  setMediaIndex(index + 1);
                  setVideo(index);
                  setPlaying(true);
                  setPinned(true);
                  window.scrollTo(0, 0);
                }}>
                  <img src={item.src} alt="" />
                  <span>@{item.handle}<br />▶ {uploads.length ? "Video" : CREATORS[product.vids[index]].v}</span>
                </button>
              ))}
            </div>
          </>}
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
                    const url = new URL("/product/" + product.id, window.location.origin);
                    if (user) url.searchParams.set("ref", user.id);
                    await navigator.clipboard.writeText(url.href);
                  } catch {
                    showToast("Allow clipboard access and try again.");
                    return;
                  }
                  setCopied(true);
                }}
              >
                {copied ? "✓ Link copied" : user ? "Copy affiliate link" : "Copy link"}
              </Button>
              <Link className="btn post" href={`/post?link=${encodeURIComponent(`/product/${product.id}`)}`}>
                Post a video
              </Link>
            </div>
          </div>
          {small && <>
            <h2>More like this</h2>
            <div className="rail similar">
              {PRODUCTS.filter(item => item.id !== product.id)
                .sort((a,b) => Number(b.cat === product.cat) - Number(a.cat === product.cat))
                .slice(0, 5).map(item => <DealTile key={item.id} product={item} />)}
            </div>
          </>}
        </div>
        <aside className="buy">
          {small && <div className="mobile-total">{quantity} × Total<b>{kes(quantity * product.price)}</b></div>}
          <p>
            Delivery to <b>Nairobi</b>
          </p>
          <p>
            Arrives <b>{arrival}</b>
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
            onClick={() => addToCart(product.id, quantity)}
          >
            {small !== null && cart[product.id] ? "Added \u2713" : "Add to cart"}
          </Button>
          <p className="holdnote">
            Pay by M-Pesa or cash on delivery. Confirm payment after delivery.
          </p>
        </aside>
      </div>
    </div>
  );
}
