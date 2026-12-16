import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { dataDir } from "./database";

const env = process.env;

async function put(url: string, key: string, bytes: Uint8Array<ArrayBuffer>, type: string) {
  const response = await fetch(url, {
    method: "PUT", headers: { AccessKey: key, "Content-Type": type }, body: bytes,
  });
  if (!response.ok) throw Error("Upload failed");
}

export async function upload(bytes: Uint8Array<ArrayBuffer>, video: boolean, title: string) {
  const name = crypto.randomUUID() + (video ? ".mp4" : ".jpg");
  if (env.CUECUP_MEDIA === "local") {
    await mkdir(join(dataDir, "media"), { recursive: true });
    await writeFile(join(dataDir, "media", name), bytes);
    return "/api/media/" + name;
  }
  if (!video) {
    const { BUNNY_STORAGE_HOST: host, BUNNY_STORAGE_ZONE: zone, BUNNY_STORAGE_KEY: key, BUNNY_CDN_URL: cdn } = env;
    if (!host || !zone || !key || (cdn && !cdn.startsWith("https://"))) throw Error("Invalid storage settings");
    const path = "/cuecup-products/" + name;
    await put("https://" + host + "/" + zone + path, key, bytes, "image/jpeg");
    return cdn ? cdn.replace(/\/$/, "") + path : "/api/media/" + name;
  }
  const { BUNNY_STREAM_LIBRARY: library, BUNNY_STREAM_KEY: key } = env;
  if (!library || !key) throw Error("Missing Stream settings");
  const endpoint = "https://video.bunnycdn.com/library/" + library + "/videos";
  const created = await fetch(endpoint, {
    method: "POST", headers: { AccessKey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!created.ok) throw Error("Stream create failed");
  const { guid } = await created.json();
  if (!guid) throw Error("No Stream video ID");
  await put(endpoint + "/" + guid, key, bytes, "application/octet-stream");
  return "https://iframe.mediadelivery.net/embed/" + library + "/" + guid + "?autoplay=false";
}
