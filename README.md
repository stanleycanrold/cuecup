# CueCup

CueCup is a video-first shop for Nairobi. Shoppers browse trending products, watch short creator clips, add items to a cart, and check out with M-Pesa or cash on delivery.

This Next.js app follows the CueCup stable UI: cream and near-black surfaces, lime accents, a wrapping shop header, and a phone layout with a bottom bar.

## What you can do

- Browse the home feed, category tiles, deals, and popular products.
- On a phone, tap a popular product or a Watch & shop clip to open the creator video.
- On a desktop with a mouse, point at a product to preview its video, then open the product page.
- Search from the header. Suggestions appear as you type.
- Open a product, choose a colour on the headphones, set a quantity, and add it to the cart.
- Check out with a Nairobi address and choose cash or M-Pesa on arrival. Guests can order directly. Accounts use a mobile number and password. The phone number is unverified. No SMS, payment or dispatch is triggered.

## Run the prototype

Use Node 22, run `npm ci`, then `npm run dev`. Add the application settings from `.env.example` to the existing environment. Keep all keys server-side. Set distinct random values for `CUECUP_PUBLISH_KEY` and `CUECUP_ORDERS_KEY`. Missing keys disable the corresponding management actions.

- For private testing, set `CUECUP_MEDIA=local`. Uploaded files and JSON data persist in `.cuecup` or the directory set by `CUECUP_DATA`.
- For Bunny, set `CUECUP_MEDIA=bunny`. Supply the regional Storage hostname without a scheme, zone name, zone password, HTTPS pull zone URL, numeric Stream library ID and Stream library API key. Allow playback from the CueCup domain. Encoding can delay availability.
- Docker Compose runs one Node process and persists data in the `cuecup-data` volume. Use `docker compose --profile tunnel up -d --build` for a configured tunnel. Preserve host-specific port mappings. Back up the volume before changing storage. Static exports cannot serve the upload and order routes.

## Video demos

Set `CUECUP_DEMO_UPLOADS=1` on the server and recreate the web container to allow visitors to publish videos without a code. Turn it off after the demo by setting it to `0` and recreating the web container. This mode allows up to ten demo clips across the catalog. The newest upload becomes the featured clip and earlier clips remain in the gallery. Anyone who can access the demo can use this quota and incur storage and encoding charges. Product publishing and order management still require their separate codes.

Set `BUNNY_STREAM_HOST` to the Stream delivery hostname without a URL scheme to use CueCup's inline player. Leave `BUNNY_CDN_URL` empty if photos should be served through CueCup from Bunny Storage.

## Try the workflow

1. Open `/shop/products`. Publish a photo and product with the publishing code. Nairobi delivery defaults to zero. Changing the fee updates products under that exact shop name. A cart pays once per shop.
2. Open the product and choose **Post a video**. Upload an MP4 up to 64 MB. The browser checks the 60-second duration limit. Each product has one featured upload. Replacing a clip leaves the old media in storage.
3. Place a test order. Open `/shop/orders` with the order management code and advance the order through Packed, On the way and Delivered. The customer can then mark it paid in `/placed`.
4. For the automated smoke test, run a separate local instance on port 3917 with local media, a fresh data directory and both keys. Run `node tests/prototype.mjs path/to/test.mp4` with the same keys. The test creates catalog and order records.

## Prototype limits

Use a trusted test group. Publishing codes apply across shops, and the order management code covers the whole queue. Orders use a single status across all shops. The server stores delivery contacts, order details, applications, account password hashes and session records. Guests keep order tokens on this browser. Signed-in users can see history on other devices. Approved sellers manage their own single-shop orders. The administrator coordinates mixed-shop orders. The file store has no multi-instance locking or account recovery. Restrict public access before accepting real orders.

## Architecture and Cloudflare release paths

The checked-in release path runs **one Next.js Node server** in Docker. The Cloudflare Tunnel proxies the configured public hostname to `http://web:3000`; the `cloudflared` container waits for the Node health check. The published host port is loopback-only for local smoke checks. Cloudflare does not execute the app's route handlers in this mode.

- The browser requests pages and `/api/*` from the same app. `src/app/api/orders/route.ts` handles prototype order creation, history, and status changes. It calculates totals from the catalog, not browser-supplied prices. Guests use a per-order token; account history is session-scoped; seller views and updates are limited to the seller's shop, with mixed-shop orders reserved for the operator. Choosing M-Pesa records a preference, not a charge, and a buyer marking an order paid is not provider settlement.
- `src/lib/database.ts` manages the file-backed product catalog and resolves old Bunny embed links at read time without rewriting saved links. `src/lib/accounts.ts` persists account/session records; orders persist on the same configured data directory. Docker mounts `cuecup-data` at `/app/data`. A temp-file rename helps avoid partial writes but does not provide a multi-process locking solution. Maintain one writer.
- **Current main:** `next.config.ts` sets `output: "standalone"`. The top-level `wrangler.toml` and `wrangler.jsonc` specify observability, not a Worker entrypoint, assets target, or a complete deployment configuration. Do not point Cloudflare Workers Builds at `main` and expect Node route handlers to become a working Worker.
- **Historical static preview:** [PR #1](https://github.com/stanleycanrold/cuecup/pull/1) used `CUECUP_STATIC_PREVIEW=1` on its static-compatible revision to export `out/` and `wrangler.preview.jsonc` to serve it. That flag does not switch current main to export. The preview is not a production fallback: no authenticated API, uploads, persisted orders, payment, SMS, or dispatch. If maintaining that demo, start from the known compatible revision in a separate checkout, build the export, and preview locally with `npx wrangler dev --config wrangler.preview.jsonc`. Confirm the export is fresh and points only to the demo before publishing it; never map that config to the production hostname.

## Verification and rollback

- Local development: `npm ci`, `npm run dev`, `npm run lint`, `npm run build`. Use a separate `CUECUP_DATA` path and synthetic records for prototype or account smoke tests.
- No standalone Cloudflare Worker deploy workflow is defined by these files. For the checked-in Node release procedure, use the tested main revision and the Windows release instructions below. `--check` still fetches/builds on the authorized host and runs disposable smoke containers; it does not replace the live web container. A full release re-tags the prior image as a rollback candidate, backs up the data volume, and checks the configured public routes. On failure the script restores the prior image and recreates the web container without rebuilding.
- Verify the live origin, storefront page, and intended Node routes after release. A public page returning HTTP 200 is not proof of checkout settlement. Keep logs, credentials and customer backups out of issues or PRs. Do not delete or replace the data volume as part of an image rollback.
- If the Tunnel cannot reach the app, start with `docker compose ps` and the `web` and `cloudflared` logs. Check that `web` is healthy and the tunnel targets `http://web:3000`; the loopback port and the container-network hostname serve different paths.

## Release from Windows

Install Paramiko for Python and FFmpeg. Use an existing trusted SSH host entry, set HOST, PASSWORD and PATH in the ignored local environment file and push the tested main branch. Run `python scripts/release.py --user lucky-13`. Use `--check` to build and smoke-test without replacing the live web container. The release uses the server's existing environment, creates a private data backup and restores the prior image if health checks fail. Retain the data volume when rolling back. Review backup retention and disk space regularly.

## Accounts and commissions

Register at /signin. Shop owners apply at /shop. A manager uses the order management code at /shop/orders to approve or decline an application. Approved sellers can upload products without a shared code and refresh their own orders. Keep management credentials private. Signed-in creators can copy product referral links. Estimated commissions use the existing 12% prototype rate per item and become confirmed after the buyer marks payment. No money is disbursed. Protect backups as private customer data.
