import type { Product } from "@/lib/catalog";

export function ClipPlayer({ product }: { product: Product }) {
  const clip = product.clip;
  if (!clip) return null;
  return clip.url.startsWith("/api/media/")
    ? <video className="clip-player" controls playsInline preload="metadata" src={clip.url} poster={product.img} />
    : <iframe className="clip-player" title={clip.caption || product.name} src={clip.url} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />;
}
