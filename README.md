# Jollibee Smart City

**An unofficial frontend-only school concept.** Browse an illustrative fast-food menu, choose a fictional branch on an offline city map, place a simulated order, and earn redeemable demo eco points. Not affiliated with or endorsed by Jollibee.

![Jollibee Smart City demo homepage](docs/Smart-City-Homepage.png)
## Run the packaged demo on Windows

1. Install **Node.js 24 LTS** if it isn't already installed.
2. Extract the full ZIP. Keep the `dist/` and `scripts/` folders next to **Start Smart City.cmd**.
3. Double-click **Start Smart City.cmd**, then open **http://127.0.0.1:4181** in Edge or Chrome. Keep the command window open.
4. No `npm install` is needed for the included production build. After Node is installed and the ZIP is extracted, the demo can run with internet access turned off.

## A 90-second class demo

1. Open **Smart City**, choose **Riverside Commons**, and set it as your branch. Delivery is intentionally unavailable there.
2. Open **Menu**, customize **1-pc Chickenjoy**, choose **Extra gravy**, set quantity to **3**, and add the meals. Open the cart.
3. Apply **JOLLY10**. The subtotal should be **₱342**, with **₱34 off**, for a pickup total of **₱308**.
4. Continue to checkout. Use **Use demo details**, pick **Reusable container**, accept the demo terms, and place the order.
5. Show the **demo pickup QR** and click **Advance demo status**. Refresh the page, then open **Eco Rewards**. The order should earn **27 points**, once.
6. For a redemption demo, add **four 6-pc Chickenjoy Buckets** and place a second pickup order with a reusable container. You’ll have **136 points**. Redeem a 100-point voucher and refresh to show **36 points** remain.
7. Use **Reset demo data** in the footer between presentations.

## What is implemented

- Eight routes: Home, Menu, Cart, Checkout, Order Status, Smart City Map, Eco Rewards, and Offers; plus a not-found view.
- Menu search, category/availability filtering, price sorting, accessible dish dialogs, optional add-ons, editable quantities, cart drawer, and promo rules.
- Pickup, dine-in, and fictional delivery. Delivery adds a mock **₱49 fee** and requires one of four fictional districts. Checkout validates a demo guest name without saving it; never enter real payment details.
- A timestamp-based order progression and a persistent presenter-only advance control. Pickup QR contains just the mock reference and is not valid at a restaurant.
- Leaflet uses a local illustrated map in simple coordinates, not geographic tiles or a map API. Branch cards also work as non-map controls.
- Reward history and balance are derived from unique order and voucher IDs. Each eligible order earns floor(subtotal / ₱20), plus a 10-point bonus when reusable packaging is offered and selected. Simulated vouchers cost 100 points and are not usable anywhere.
- One versioned Zustand snapshot in localStorage keeps cart, branch, confirmed orders, and voucher changes together. This is a single-browser demo, not shared checkout across devices or concurrent tabs. Nothing is charged or sent to a restaurant.

## Develop and test from VS Code

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd start
```

Use separate terminals for long-running commands. To run the production-browser tests, start `npm.cmd start` in one terminal, then run:

```powershell
npx.cmd playwright install chromium
npm.cmd run test:browser
```

`src/domain/` contains fixtures and pure pricing, status, and rewards rules; `src/store/` owns persistence and state transitions; `src/components/` contains shared UI; `src/pages/` handles presentation and flow. Order tools, map, and rewards are loaded on demand. Tailwind design tokens are in `src/style.css`.

## Static hosting

Vercel: import the repository as a Vite project, build with `npm run build`, output `dist`; the included `vercel.json` handles client routes. Netlify: set build to `npm run build` and publish `dist`; the included `public/_redirects` is copied into the output. Verify a direct reload at `/menu` and `/locations` after deploying. No remote deployment or repository was created for this delivery.

## Assets and identity

The city mark and map are original project assets. The campaign and food imagery are AI-generated and do not depict official products. Fredoka and Inter are self-hosted; their Open Font Licenses are included in `licenses/`. The concept name describes the subject of the student project, not a commercial or official service. The concept wordmark is available in PNG and SVG in `public/brand/`.

Hosting references: [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) and [Netlify SPA rewrites](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/).

## Verification

The build passed TypeScript, ESLint, and 13 Vitest cases. Chromium checked nine route states at 360, 390, 820 and 1440px, including the populated cart, the offline map, checkout errors, pickup and delivery, QR visibility, progress after reload, reward redemption, storage failure, and reset. The walkthrough also blocked all external requests. Automated axe checks ran on five routes; this is not a complete accessibility audit.
