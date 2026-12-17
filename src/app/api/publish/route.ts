import { currentUser } from "@/lib/accounts";
import { approvedShop } from "@/lib/shops";
import sharp from "sharp";
import { authorized, readCatalog, saveProduct } from "@/lib/database";
import { CATS } from "@/lib/catalog";
import { upload } from "@/lib/media";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

let demoInFlight = 0;

export async function POST(request: Request) {
  const user = await currentUser();
  const seller = approvedShop(user?.id);
  const authenticated = authorized(request);
  const demo = !authenticated && process.env.CUECUP_DEMO_UPLOADS === "1";
  if (!authenticated && !demo && !seller) return fail("Check your publishing code.", 403);
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 65 * 1024 * 1024) return fail("Upload limit is 64 MB.", 413);
  const form = await request.formData().catch(() => null);
  if (!form) return fail("Invalid upload.");
  if (!authenticated && !seller && !form.has("product")) return fail("Product publishing requires a code.", 403);
  const field = (key: string) => String(form.get(key) || "").trim();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return fail("Select a file.");
  try {
    if (form.has("product")) {
      if (!authenticated && !demo) return fail("Video publishing requires a code.", 403);
      const id = Number(field("product"));
      const catalog = readCatalog();
      const product = catalog[id];
      if (!field("product") || !product) return fail("Choose a valid product.");
      if (!demo && product.clip && product.clip.url !== field("replace")) return fail("A video already exists. Refresh before replacing it.", 409);
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (file.size > 64 * 1024 * 1024 || file.type !== "video/mp4" ||
          Buffer.from(bytes.subarray(4, 8)).toString() !== "ftyp") return fail("Choose an MP4 up to 64 MB.");
      const caption = field("caption").slice(0, 200);
      if (demo) {
        const published = catalog.flatMap(p => [p.clip, ...(p.previousClips ?? [])]).filter(c => c?.demo).length;
        if (published + demoInFlight >= 10) return fail("The demo has reached its ten-video limit.", 429);
        demoInFlight++;
      }
      try {
        const url = await upload(bytes, true, caption || product.name);
        const by = field("by").slice(0, 40) || "Shop";
        saveProduct(products => {
          const current = products[id];
          const previousClips = current.previousClips ?? [];
          if (demo && current.clip) previousClips.unshift({ ...current.clip, by: current.by });
          return { ...current, clip: { url, caption, by, demo }, previousClips, by };
        });
      } finally {
        if (demo) demoInFlight--;
      }
      return Response.json({ id });
    }
    const name = field("name"), shop = authenticated ? field("shop") : seller || "", cat = field("cat");
    const price = Number(field("price")), delivery = Number(field("delivery"));
    if (!name || !shop || name.length > 120 || shop.length > 60 || !CATS.slice(1).some(c => c === cat)
        || !Number.isInteger(price) || price < 1 || price > 10000000
        || !Number.isInteger(delivery) || delivery < 0 || delivery > 10000) return fail("Check the product details.");
    if (file.size > 8 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(file.type)) return fail("Choose a JPEG, PNG or WebP up to 8 MB.");
    if (field("about").length > 500) return fail("Shorten the description.");
    const image = await sharp(await file.arrayBuffer(), { limitInputPixels: 40000000 })
      .rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).jpeg().toBuffer().catch(() => null);
    if (!image) return fail("Could not read this image.");
    const img = await upload(new Uint8Array(image), false, name);
    const product = saveProduct(products => {
      for (const item of products) if (item.shop === shop) item.delivery = delivery;
      return { id: products.length, name, shop, cat, price, delivery, img, was: 0,
        bought: "New", by: shop, views: "", vids: [], ts: [], about: [field("about")].filter(Boolean) };
    });
    return Response.json({ id: product.id }, { status: 201 });
  } catch {
    return fail("Upload failed. Check media storage settings and retry.", 502);
  }
}
