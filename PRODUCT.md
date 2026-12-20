# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users
Adults (18+) in Colombia, at home in the evening, who want a bottle of wine delivered now: a last-minute dinner, a visit, a night in. They browse on their phone, pick quickly, and send the order through WhatsApp.

## Product Purpose
Cava Nocturna is a real wine shop's ordering app. It lets a customer verify their age, browse a short curated catalog, read what a wine tastes like and pairs with, build a cart, and send a complete order (items, totals, delivery details, payment method) to the shop's WhatsApp. Success: an order sent in a few minutes without calling the store.

## Positioning
A night delivery wine shop: same-day delivery for orders before 8 p.m., a small curated selection instead of a supermarket wall, and ordering that ends in a WhatsApp chat with the store, not an anonymous checkout.

## Operating Context
Used on iPhone and Android (Expo / React Native), primarily as an installed app; also builds to web. Evening and night use, often indoors in low light. Orders are confirmed by the store over WhatsApp; payment happens on delivery (cash, Nequi/transfer, card terminal).

## Capabilities and Constraints
- Age gate (18+) blocks the app until confirmed; persisted on device.
- Catalog of 10 wines (`data/wines.ts`), categories Tinto, Blanco, Rosado, Espumoso; search by name, grape, type; price filters.
- Wine detail: tasting notes (aroma, flavor, body), alcohol, serving temperature, pairing, quantity.
- Cart with quantities, subtotal, delivery fee (free from the threshold in `constants/config.ts`), delivery form, payment method selector.
- Order history stored only on the device.
- Delivery details (name, phone, address, neighborhood, payment method) from the last sent order are remembered on the device and prefill the next order; the customer can erase them ("Borrar"). Not synced across devices.
- Delivery only (confirmed by the owner): no store pickup, and no shipping outside the city. Every order is a home delivery within city limits.
- No accounts, no online payment, no backend.
- Prices in Colombian pesos (COP). Interface 100% in Spanish.
- Open: real WhatsApp number (placeholder `573000000000`), the city's name, and hours are provisional until the owner confirms them.
- Alcohol app: App Store review requires age rating and the business's license to sell alcohol.

## Brand Commitments
- Name: VinoLux. Tagline: "Descubre el arte de brindar". (Renamed from "Cava Nocturna" on 2026-12-19 at the owner's request; both live in `constants/config.ts`.)
- Look: follows the owner's VinoLux mockup — dark top bar and footer, full-bleed wine hero "Grandes vinos, grandes momentos", dark benefits strip, white product cards with a full-width wine "Agregar al carrito" button, gold promo banner. On wide web screens: top nav + cart sidebar, bottom tabs hidden. On phones: same style, bottom tabs kept.
- Claims: only true ones. "Compra segura y confiable" and "Atención personalizada" from the mockup were NOT used until the owner confirms them. "Oferta" badge + struck price appear only when a wine has `originalPrice`.
- Voice: elegant and warm Spanish (tú form), responsible-drinking notices ("Bebe con moderación").

## Evidence on Hand
- Wine photos: Pexels stock URLs in `data/wines.ts` (not the shop's own bottles).
- Wine names and descriptions in `data/wines.ts` are placeholder catalog content to be replaced by the shop's real stock.
- No testimonials, ratings, or press: do not invent them.

## Product Principles
- Get from wanting a bottle to a sent order in minutes.
- Help a non-expert choose with confidence (what it tastes like, what it goes with).
- Be clear about cost before WhatsApp opens: no surprises in delivery fee or total.
- Responsible sale of alcohol is part of the product, not fine print.
