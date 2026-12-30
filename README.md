# cheese-n-crunch
## Storefront setup

Set RESTAURANT_WHATSAPP in .env.local to the restaurant's international WhatsApp number including the country code. Rebuild after updating it. Without a configured number, the button opens a local demo with a placeholder number.

In app/highlights.ts, supply bestSellers with confirmed catalog IDs and reviews with approved quotes and star ratings from 1 to 5. Empty lists show curated picks and clearly labeled sample reviews. Wishlist and personal review data stay in local browser storage.

Checkout is a demo. Delivery costs Rs. 99, pickup is free, and CRUNCH10 discounts the item subtotal by 10% rounded to the nearest rupee. No payments or customer details are submitted.
