# Cheese N Crunch

## Local setup

Use Node 24 with npm. Run `npm ci` and `npm run dev`. Open http://localhost:3000 and http://localhost:3000/admin in separate tabs. On a fresh clone generate a random admin key with `openssl rand -hex 32` and put it in .env.local as ADMIN_KEY. Keep this server secret private. The dashboard requires at least 24 characters, holds the key in memory and signs out on reload.

Run `npm run build && npm test` for production compilation and HTTP integration tests. Tests start a loopback server with an isolated temporary SQLite database and simulated Stripe events. Run `npm start` to serve the build.

## Restaurant workflow

- Admin can update prices, descriptions and availability for existing products. Reload open storefronts after changes. Disabling a dish disables its combos. Product names, categories, photos, combo composition and new items are maintained in app/catalog.tsx. Keep IDs stable by preserving array positions.
- Cash orders enter the dashboard immediately. Card orders appear after verification. The kitchen checks for changes every 15 seconds. Advance orders through preparation to collection or delivery. Cash orders can be cancelled before completion. Online refunds require separate merchant handling.
- Delivery costs Rs. 99. Pickup is free. CRUNCH10 rounds 10% of the subtotal to the nearest rupee. Set DELIVERY_AREAS to a comma-separated list to restrict delivery selections. Leaving it empty accepts any address.
- Customers can copy their private tracking link. Anyone with the full link can see the order summary. The browser remembers the last 20 links and polls active orders every 10 seconds. Customer contact details are available to admins. Reviews appear after approval.
- Set RESTAURANT_PHONE, RESTAURANT_EMAIL, RESTAURANT_ADDRESS, RESTAURANT_HOURS and RESTAURANT_WHATSAPP for contact details. Include the country code for WhatsApp. Customers choose whether to send a prefilled order summary.

## Optional Stripe checkout

Use an eligible merchant account with PKR card support. Configure STORE_URL with your public HTTPS origin, STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. Register /api/stripe for checkout.session.completed snapshot events. Restart after changes. Verify checkout, cancellation, webhook delivery and order visibility with test credentials before live use. Missing settings hide card checkout.

## Hosting

Run one Node server on persistent storage. SQLite defaults to .data/shop.sqlite. Set ORDER_DB to an absolute file path on a mounted volume to override it. Back up using SQLite-aware tools. Ephemeral serverless storage can lose orders. Move to a shared database before scaling horizontally.

Before public launch configure HTTPS, request limits and abuse protection, restrict dashboard access, rotate the local key, confirm delivery coverage and pricing, and establish retention and deletion procedures for customer data. Avoid logging private tracking URLs, request bodies or authorization headers.

## Storefront launch checks

Set STORE_URL to the public site origin before building to populate sitemap.xml, the sitemap reference in robots.txt and the social preview image. A local build without this setting omits public URLs. Confirm the five product images in public/, menu descriptions, prices and deal contents against the restaurant’s approved menu. Existing SQLite rows preserve price and description edits across builds.
