# CueCup

CueCup is a video-first shop for Nairobi. Shoppers browse trending products, watch short creator clips, add items to a cart, and check out with M-Pesa or cash on delivery.

This Next.js app follows the CueCup stable UI: cream and near-black surfaces, lime accents, a wrapping shop header, and a phone layout with a bottom bar.

## What you can do

- Browse the home feed, category tiles, deals, and popular products.
- On a phone, tap a popular product or a Watch & shop clip to open the creator video.
- On a desktop with a mouse, point at a product to preview its video, then open the product page.
- Search from the header. Suggestions appear as you type.
- Open a product, choose a colour on the headphones, set a quantity, and add it to the cart.
- Check out with a Nairobi address and choose cash or M-Pesa on arrival. Phone verification is simulated. No SMS, payment or delivery is triggered.

## Run the prototype

Use Node 22, run `npm ci`, then `npm run dev`. Add the application settings from `.env.example` to the existing environment. Keep all keys server-side. Set distinct random values for `CUECUP_PUBLISH_KEY` and `CUECUP_ORDERS_KEY`. Missing keys disable the corresponding management actions.

- For private testing, set `CUECUP_MEDIA=local`. Uploaded files and JSON data persist in `.cuecup` or the directory set by `CUECUP_DATA`.
- For Bunny, set `CUECUP_MEDIA=bunny`. Supply the regional Storage hostname without a scheme, zone name, zone password, HTTPS pull zone URL, numeric Stream library ID and Stream library API key. Allow playback from the CueCup domain. Encoding can delay availability.
- Docker Compose runs one Node process and persists data in the `cuecup-data` volume. Use `docker compose --profile tunnel up -d --build` for a configured tunnel. Preserve host-specific port mappings. Back up the volume before changing storage. Static exports cannot serve the upload and order routes.

## Video demos

Set \`CUECUP_DEMO_UPLOADS=1\` on the server and recreate the web container to allow visitors to publish videos without a code. Turn it off after the demo by setting it to \`0\` and recreating the web container. This mode allows up to ten demo clips across the catalog. The newest upload becomes the featured clip and earlier clips remain in the gallery. Anyone who can access the demo can use this quota and incur storage and encoding charges. Product publishing and order management still require their separate codes.

Set \`BUNNY_STREAM_HOST\` to the Stream delivery hostname without a URL scheme to use CueCup's inline player. Leave \`BUNNY_CDN_URL\` empty if photos should be served through CueCup from Bunny Storage.

## Try the workflow

1. Open `/shop/products`. Publish a photo and product with the publishing code. Nairobi delivery defaults to zero. Changing the fee updates products under that exact shop name. A cart pays once per shop.
2. Open the product and choose **Post a video**. Upload an MP4 up to 64 MB. The browser checks the 60-second duration limit. Each product has one featured upload. Replacing a clip leaves the old media in storage.
3. Place a test order. Open `/shop/orders` with the order management code and advance the order through Packed, On the way and Delivered. The customer can then mark it paid in `/placed`.
4. For the automated smoke test, run a separate local instance on port 3917 with local media, a fresh data directory and both keys. Run `node tests/prototype.mjs path/to/test.mp4` with the same keys. The test creates catalog and order records.

## Prototype limits

Use a trusted test group. Publishing codes apply across shops, and the order management code covers the whole queue. Orders use a single status across all shops. The server stores product summaries, totals and status. The browser keeps the latest order token, address, contact details and cart. This single-process file store has no multi-instance locking, customer account recovery or rate limiting. Restrict public access before accepting real orders.

## Release from Windows

Install Paramiko for Python and FFmpeg. Use an existing trusted SSH host entry, set HOST, PASSWORD and PATH in the ignored local environment file and push the tested main branch. Run `python scripts/release.py --user lucky-13`. Use `--check` to build and smoke-test without replacing the live web container. The release uses the server's existing environment, creates a private data backup and restores the prior image if health checks fail. Retain the data volume when rolling back. Review backup retention and disk space regularly.
