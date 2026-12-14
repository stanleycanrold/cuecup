import { notFound } from "next/navigation";
import { ProductView } from "@/components/product-view";
import { productById, PRODUCTS } from "@/lib/catalog";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: String(product.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = productById(Number(id));
  return { title: product ? `CueCup – ${product.name}` : "CueCup – watch & shop" };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = productById(Number(id));
  if (!product) notFound();
  return <ProductView key={product.id} product={product} />;
}
