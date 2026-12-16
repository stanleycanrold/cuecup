"use client";

import { usePreviewAllowed } from "@/lib/preferences";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlayMark } from "@/components/icons";
import { CREATORS, discount, kes, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function DealTile({ product }: { product: Product }) {
  return (
    <Link className="deal" href={`/product/${product.id}`} data-hid={product.vids.length && !product.clip ? product.id : undefined}>
      <span className="ph" style={{ display: "block" }}>
        <img src={product.img} alt={product.name} />
        {product.was ? <span className="off">{discount(product)}</span> : null}
        <span className="hvbdg">
          <PlayMark /> {product.clip ? 1 : product.vids.length}
        </span>
      </span>
      <span className="meta">
        <span className="n">{product.name}</span>
        <b className="pr">{kes(product.price)}</b>
        {product.was ? <s>{kes(product.was)}</s> : null}
      </span>
    </Link>
  );
}

export function PopularTile({ product }: { product: Product }) {
  const { lastWatched, openPeek } = useStore();
  const router = useRouter();
  const allowPreview = usePreviewAllowed();
  const preview = product.id === 0 && allowPreview && !product.clip;
  const videos = product.clip ? 1 : product.vids.length;

  function onClick() {
    const hover = window.matchMedia(
      "(min-width: 768px) and (hover: hover) and (pointer: fine)",
    ).matches;
    if (hover || !videos) {
      router.push(`/product/${product.id}`);
      return;
    }
    openPeek(product.id);
  }

  return (
    <button
      type="button"
      className="deal ptile"
      data-peek={product.id}
      data-hid={product.vids.length && !product.clip ? product.id : undefined}
      aria-label={`Watch the video for ${product.name}`}
      onClick={onClick}
      style={{
        border: 0,
        padding: 0,
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        width: "auto",
        font: "inherit",
      }}
    >
      <span
        className="ph"
        style={{
          display: "block",
          ...(preview ? { outline: "3px solid #d8f944", outlineOffset: "-3px" } : {}),
        }}
      >
        <img src={preview ? CREATORS.kevo.img : product.img} alt="" />
        {preview ? (
          <span className="pbar">
            <i />
          </span>
        ) : null}
        {videos > 0 && <span className="bdg">
          <PlayMark /> {preview ? "Preview · tap to watch" : `${videos} video${videos === 1 ? "" : "s"}`}
        </span>}
        {lastWatched === product.id ? <span className="lw">Last watched</span> : null}
      </span>
      <span className="meta">
        <span className="n">{product.name}</span>
        <span>
          <b className="pr">{kes(product.price)}</b>{" "}
          {product.was ? <s>{kes(product.was)}</s> : null}
        </span>
        <span style={{ color: "#5f5f5f", fontSize: 12 }}>{product.bought}</span>
      </span>
    </button>
  );
}

export function ClipButton({
  productId,
  video = 0,
  showPrice = false,
  title,
  label,
}: {
  productId: number;
  video?: number;
  showPrice?: boolean;
  title?: string;
  label: string;
}) {
  const { products: PRODUCTS } = useStore();
  const { openPeek } = useStore();
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product) return null;
  const creator = product.clip ? { img: product.img, h: product.by, v: "Video" } : CREATORS[product.vids[video] ?? product.vids[0]];

  return (
    <button
      type="button"
      className="clip"
      data-peek={productId}
      data-vi={video}
      aria-label={label}
      onClick={() => openPeek(productId, video)}
    >
      <img src={creator.img} alt="" />
      <span className="v">
        <PlayMark /> {creator.v}
      </span>
      <span className="b">
        @{creator.h}
        {showPrice ? (
          <i>
            <span>{title || product.name.split(",")[0]}</span>
            <b>{kes(product.price)}</b>
          </i>
        ) : null}
      </span>
    </button>
  );
}
