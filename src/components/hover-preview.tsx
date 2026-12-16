"use client";

import { useEffect, useRef, useState } from "react";
import { ClipPlayer } from "./clip-player";
import { Icon } from "@/components/icons";
import { CREATORS, kes } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function HoverPreview() {
  const { products, cart, addToCart, soundOn, toggleSound } = useStore();
  const [preview, setPreview] = useState<{
    id: number;
    video: number;
    left: number;
    top: number;
    width: number;
    origin: string;
    leaving?: boolean;
  } | null>(null);
  const pending = useRef<HTMLElement | null>(null);
  const tile = useRef<HTMLElement | null>(null);
  const previewRef = useRef(preview);
  const leaving = useRef(false);
  const timers = useRef({ open: 0, close: 0, exit: 0 });
  const lastClose = useRef(0);
  const live = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");

    function clearPending() {
      if (pending.current) pending.current.classList.remove("hvp");
      pending.current = null;
    }

    function close() {
      window.clearTimeout(timers.current.open);
      window.clearTimeout(timers.current.close);
      clearPending();
      if (tile.current) tile.current.classList.remove("hvl");
      tile.current = null;
      lastClose.current = Date.now();
      const current = previewRef.current;
      if (!current || leaving.current) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      leaving.current = true;
      const next = { ...current, leaving: true };
      previewRef.current = next;
      setPreview(next);
      timers.current.exit = window.setTimeout(() => {
        leaving.current = false;
        previewRef.current = null;
        setPreview(null);
        if (live.current) live.current.textContent = "";
      }, reduce ? 0 : 500);
    }

    function open(element: HTMLElement) {
      window.clearTimeout(timers.current.open);
      window.clearTimeout(timers.current.exit);
      leaving.current = false;
      clearPending();
      if (tile.current && tile.current !== element) tile.current.classList.remove("hvl");
      tile.current = element;
      element.classList.add("hvl");
      const id = Number(element.dataset.hid);
      const rect = element.getBoundingClientRect();
      const width = Math.max(260, Math.round(rect.width * 1.36));
      const left = Math.max(12, Math.min(rect.left - (width - rect.width) / 2, window.innerWidth - width - 12));
      const top = Math.max(12, rect.top - 44);
      const next = {
        id,
        video: 0,
        left,
        top,
        width,
        origin: `${rect.left + rect.width / 2 - left}px ${rect.top + rect.height / 2 - top}px`,
      };
      previewRef.current = next;
      setPreview(next);
      if (live.current) {
        live.current.textContent = "Playing: move to another product to switch, click to open it";
      }
    }

    function onOver(event: MouseEvent) {
      if (!media.matches) return;
      const target = event.target as HTMLElement;
      const hit = target.closest<HTMLElement>("[data-hid]");
      const panel = target.closest("#hv");
      if (panel) {
        window.clearTimeout(timers.current.close);
        if (leaving.current && previewRef.current) {
          window.clearTimeout(timers.current.exit);
          leaving.current = false;
          const next = { ...previewRef.current, leaving: false };
          previewRef.current = next;
          setPreview(next);
        }
        return;
      }
      if (!hit) {
        if (tile.current || pending.current || previewRef.current) {
          window.clearTimeout(timers.current.open);
          clearPending();
          window.clearTimeout(timers.current.close);
          timers.current.close = window.setTimeout(close, 150);
        }
        return;
      }
      window.clearTimeout(timers.current.close);
      if (tile.current === hit || pending.current === hit) return;
      window.clearTimeout(timers.current.open);
      clearPending();
      if (tile.current || Date.now() - lastClose.current < 1000) {
        open(hit);
        return;
      }
      pending.current = hit;
      hit.classList.add("hvp");
      timers.current.open = window.setTimeout(() => open(hit), 350);
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    document.addEventListener("mouseover", onOver);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
      window.clearTimeout(timers.current.exit);
    };
  }, []);

  useEffect(() => { previewRef.current = preview; }, [preview]);

  const product = preview ? products[preview.id] : null;
  const creator = product && !product.clip ? CREATORS[product.vids[preview!.video % product.vids.length]] : null;

  return (
    <>
      <div ref={live} id="hvlive" className="sr" role="status" aria-live="polite" />
      <div
        id="hv"
        role="region"
        aria-label="Video preview"
        className={preview && !preview.leaving ? "hv-on" : undefined}
        hidden={!preview || !product || (!creator && !product.clip)}
        style={
          preview
            ? {
                left: preview.left,
                top: preview.top,
                width: preview.width,
                transformOrigin: preview.origin,
              }
            : undefined
        }
      >
        {preview && product && (product.clip || creator) ? (
          <>
          <div className="hvv">
            {product.clip ? <ClipPlayer key={product.clip.url} product={product} /> : creator && <>
            <img src={creator.img} alt={`Video by ${creator.h} showing ${product.name}`} />
            <div className="hvb">
              {product.vids.map((_, index) => (
                <span key={index}>
                  <i
                    className={index === preview.video ? "run" : index < preview.video ? "done" : ""}
                    onAnimationEnd={() => {
                      if (product.vids.length > 1) {
                        setPreview((current) =>
                          current
                            ? { ...current, video: (current.video + 1) % product.vids.length }
                            : current,
                        );
                      }
                    }}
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
                  onClick={() =>
                    setPreview((current) =>
                      current
                        ? {
                            ...current,
                            video: (current.video - 1 + product.vids.length) % product.vids.length,
                          }
                        : current,
                    )
                  }
                />
                <button
                  type="button"
                  className="hvz r"
                  aria-label="Next video"
                  onClick={() =>
                    setPreview((current) =>
                      current
                        ? { ...current, video: (current.video + 1) % product.vids.length }
                        : current,
                    )
                  }
                />
              </>
            ) : null}
            <span className="hvw">
              <img className="av" src={creator.img} alt="" />
              <b>@{creator.h}</b>
              <small>
                {product.vids.length > 1
                  ? `video ${preview.video + 1} of ${product.vids.length}`
                  : "1 video"}{" "}
                · from {product.ts[preview.video]}
              </small>
            </span>
            </>}
          </div>
          <div className="hvi">
            <span className="hvn">{product.name}</span>
            <span>
              <b className="pr" style={{ fontSize: 20 }}>
                {kes(product.price)}
              </b>{" "}
              {product.was ? <s>{kes(product.was)}</s> : null}
            </span>
            <div className="hvx">
              <button
                type="button"
                className="btn"
                onClick={() => addToCart(product.id, 1)}
              >
                {cart[product.id] ? "Added \u2713" : "Add to cart"}
              </button>
              <a className="btn ghost" href={`/product/${product.id}`}>
                See details
              </a>
            </div>
          </div>
          </>
        ) : null}
      </div>
    </>
  );
}
