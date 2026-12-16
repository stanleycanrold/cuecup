import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { dataDir } from "@/lib/database";

export async function GET(request: Request, ctx: RouteContext<"/api/media/[name]">) {
  const { name } = await ctx.params;
  if (!/^[a-f0-9-]{36}\.(jpg|mp4)$/.test(name)) return new Response(null, { status: 404 });
  const data = await readFile(join(dataDir, "media", name)).catch(() => null);
  if (!data) return new Response(null, { status: 404 });
  const headers = new Headers({
    "Content-Type": name.endsWith(".jpg") ? "image/jpeg" : "video/mp4",
    "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
  });
  const range = request.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/);
  if (!range) return new Response(data, { headers });
  const start = Number(range[1]);
  const end = Math.min(Number(range[2] || data.length - 1), data.length - 1);
  if (start > end) return new Response(null, { status: 416 });
  headers.set("Content-Range", "bytes " + start + "-" + end + "/" + data.length);
  return new Response(data.subarray(start, end + 1), { status: 206, headers });
}
