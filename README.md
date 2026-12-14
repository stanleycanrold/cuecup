# CueCup

CueCup is a video-first shop for Nairobi. Shoppers browse trending products, watch short creator clips, add items to a cart, and check out with M-Pesa or cash on delivery.

This Next.js app follows the CueCup stable UI: cream and near-black surfaces, lime accents, a wrapping shop header, and a phone layout with a bottom bar.

## What you can do

- Browse the home feed, category tiles, deals, and popular products.
- On a phone, tap a popular product or a Watch & shop clip to open the creator video.
- On a desktop with a mouse, point at a product to preview its video, then open the product page.
- Search from the header. Suggestions appear as you type.
- Open a product, choose a colour on the headphones, set a quantity, and add it to the cart.
- Check out with a Nairobi address. M-Pesa shows a simulated payment prompt. Cash on delivery skips that step.
- Save a name and phone on this device for faster checkout. That sign-in is local only.

Cart, the saved shopper, and the last order stay in the browser. No real payment is taken.

## Run locally

```bash
npm install
npm run dev
```

Open the local address printed by the dev server.

```bash
npm start
```

`npm start` builds the app, then serves it. `npm run start` failed before this change because there was no production build in `.next`.

## Stack

Next.js, TypeScript, Tailwind CSS, and shadcn/ui.
