"use client";

import { useEffect, useRef } from "react";
import { ClipPlayer } from "./clip-player";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Icon, PlayMark } from "@/components/icons";
import { CREATORS, kes } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function PeekDialog() {
  const { products: PRODUCTS } = useStore();
  const store = useStore();
  const router = useRouter();
  const touch = useRef({ x: 0, y: 0 });
  const product = PRODUCTS[store.peek.productId] ?? PRODUCTS[0];
  const videoCount = product.clip ? 1 : product.vids.length;
  const videoIndex = store.peek.video % videoCount;
  const creator = CREATORS[product.vids[videoIndex]];

  useEffect(() => {
    if (!store.peek.open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") goProduct(1);
      if (event.key === "ArrowLeft") goProduct(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function goProduct(delta: number) {
    let next = store.peek.productId + delta;
    while (PRODUCTS[next] && !PRODUCTS[next].clip && !PRODUCTS[next].vids.length) next += delta;
    if (PRODUCTS[next]) store.setPeekProduct(next);
  }

  function goVideo(delta: number) {
    const count = PRODUCTS[store.peek.productId].vids.length;
    store.setPeekVideo((store.peek.video + delta + count) % count);
  }

  return (
    <Dialog
      open={store.peek.open}
      onOpenChange={(open) => {
        if (!open) store.closePeek();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="peek-dialog"
        onTouchStart={(event) => {
          touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }}
        onTouchEnd={(event) => {
          const dx = event.changedTouches[0].clientX - touch.current.x;
          const dy = event.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dy) > 80 && Math.abs(dy) > Math.abs(dx) && dy > 0) store.closePeek();
          else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) goProduct(dx < 0 ? 1 : -1);
        }}
      >
        <DialogTitle className="sr">Creator videos</DialogTitle>
        <DialogDescription className="sr">
          Swipe down or tap outside to go back to shopping.
        </DialogDescription>
        <div className="pks">
          <div className="pkh">
            <button type="button" className="g" onClick={() => store.closePeek()}>
              <i />
              Swipe down or tap outside to go back
            </button>
            <button type="button" className="xb" aria-label="Close" onClick={() => store.closePeek()}>
              ✕
            </button>
          </div>
          <div className="pkw">
            <div className="pkc">
              <div className="pkv">
                {product.clip ? <ClipPlayer key={product.clip.url} product={product} /> : creator && <>
                <img src={creator.img} alt={`Video by ${creator.h} for ${product.name}`} />
                <div className="bars">
                  {product.vids.map((_, index) => (
                    <span key={index}>
                      <i
                        className={index === videoIndex ? "run" : index < videoIndex ? "done" : ""}
                        onAnimationEnd={() => {
                          if (videoCount > 1) goVideo(1);
                        }}
                      />
                    </span>
                  ))}
                </div>
                {videoCount > 1 ? (
                  <>
                    <button type="button" className="vz l" aria-label="Previous video" onClick={() => goVideo(-1)} />
                    <button type="button" className="vz r" aria-label="Next video" onClick={() => goVideo(1)} />
                  </>
                ) : null}
                <div className="who">
                  <b>@{creator.h}</b>
                  <span>
                    <PlayMark /> {creator.v}
                  </span>
                  <button type="button" onClick={() => store.toggleSound()}>
                    <Icon name={store.soundOn ? "on" : "off"} size={14} />
                    {store.soundOn ? " Sound on" : " Sound off"}
                  </button>
                </div>
                </>}
              </div>
              <div className="pki">
                <img src={product.img} alt="" />
                <span>
                  <b>{product.name}</b>
                  <br />
                  {kes(product.price)} {product.was ? <s>{kes(product.was)}</s> : null}
                </span>
              </div>
              <div className="pka">
                <Button
                  type="button"
                  className="btn"
                  onClick={() => store.addToCart(product.id, 1)}
                >
                  {store.cart[product.id] ? "Added \u2713" : "Add to cart"}
                </Button>
                <Button
                  type="button"
                  className="btn ghost"
                  onClick={() => {
                    store.closePeek();
                    router.push(`/product/${product.id}`);
                  }}
                >
                  View product
                </Button>
              </div>
            </div>
          </div>
          <div className="pkn">
            <button
              type="button"
              aria-label="Previous product"
              style={{ opacity: store.peek.productId === 0 ? 0.35 : 1 }}
              onClick={() => goProduct(-1)}
            >
              ‹
            </button>
            <div className="dots">
              {PRODUCTS.map((item) => (
                <i
                  key={item.id}
                  className={item.id === store.peek.productId ? "on" : ""}
                  style={{ width: 6 }}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next product"
              style={{ opacity: store.peek.productId === PRODUCTS.length - 1 ? 0.35 : 1 }}
              onClick={() => goProduct(1)}
            >
              ›
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
