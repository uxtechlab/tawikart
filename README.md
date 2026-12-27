# TawiKart — Jammu & Kashmir's Own Marketplace

An Amazon-style hyperlocal e-commerce marketplace and **AI Seller Studio** built for Jammu & Kashmir artisans, farmers, and family retail businesses.

## Key Features

- **Buyer Marketplace (`/`)**
  - Two-row Amazon-style responsive header + mobile bottom navigation bar.
  - **English | हिंदी | डोगरी** full UI and catalog localization (Dogri in Devanagari script).
  - Compact J&K heritage hero banner with scrollable **Shop by District** pill bar (9 districts).
  - Category filters, price/rating sorting, and **GI-Tagged Only** toggle.
  - 15 pre-seeded authentic J&K products with custom local photography in `public/images/`.
  - Product detail modal with shareable deep-links (`/product/:id`), quantity selector, **Add to Cart**, and **Buy on WhatsApp**.
- **Seller Mini-Storefront (`/shop/:slug`)**
  - Dedicated shop view showing seller listings, district badge, GI count, rating, **Copy Shop Link**, and direct WhatsApp chat.
- **Cart, Razorpay, Wishlist & Order History**
  - Slide-over **Cart Drawer** with quantity controls, delivery details, **Razorpay Test Checkout** (`rzp_test_...` via Checkout.js + optional demo simulation fallback), combined **Order on WhatsApp**, optional per-seller WhatsApp split, and **Pay via UPI QR** tab generating a live scannable `upi://pay` SVG QR code via `qrcode.react`.
  - Optional Vercel Serverless Functions (`api/razorpay/create-order.js` & `api/razorpay/verify.js`) perform server-side order creation and HMAC-SHA256 signature verification when `RAZORPAY_KEY_SECRET` is configured on Vercel (never expose the secret in `VITE_` client env vars!).
  - Local **Wishlist / Saved Items** and **Order History** persisted in `localStorage`.
- **AI Seller Studio (`/sell`)**
  - **Snap-to-Listing (Multimodal):** Upload or capture a product photo (`accept="image/*" capture="environment"`), auto-compressed via Canvas, sent to Gemini (`gemini-3.5-flash-lite` default, configurable in Settings).
  - **Voice-to-Listing:** Browser Web Speech API (`hi-IN` / `en-IN` toggle) transcribes spoken shopkeeper notes and auto-fills all trilingual listing fields.
  - **Stage-Safe Demo Presets:** One-click sample photos & voice note so live pitches work even without a camera, microphone, or API key.
  - Editable English / हिंदी / डोगरी fields, ready-to-copy WhatsApp Status / Instagram caption, instant publish, plus edit & delete controls.
- **AI Gift & Shopping Concierge**
  - Floating launcher and slide-over chat drawer that matches natural-language queries (budget in ₹, district, gifting, dry fruits, GI crafts) against the live catalog with direct **Add to Cart** buttons and an offline keyword/price fallback.
- **Resilient Settings & API Key Modal**
  - Uses `import.meta.env.VITE_GEMINI_API_KEY` or an optional browser-only override stored in `localStorage`.
  - Model switcher: `gemini-3.5-flash-lite` (recommended replacement for deprecated `gemini-2.5-flash`), `gemini-3.6-flash`, and `gemini-2.5-flash`.
  - Force Demo Mode toggle, configurable Marketplace WhatsApp number & Merchant UPI VPA, and **Reset Demo Data**.

## Getting Started

```bash
npm install
cp .env.example .env   # Optional: add VITE_GEMINI_API_KEY
npm run dev
```

## Demo Login Accounts (Multi-Role Auth)

Visit `/login` (or click **Sign In** in the header) for **1-Click Demo Login** or email/password sign-in:

| Role | Email | Password | Portal |
| --- | --- | --- | --- |
| **Customer** | `customer@tawikart.in` | `demo123` | `/account` — Orders, Saved Items & Profile |
| **Seller** | `seller@tawikart.in` | `demo123` | `/seller` (`/sell`) — AI Studio, Listings, Orders & Recharts Analytics |
| **Super Admin** | `admin@tawikart.in` | `admin123` | `/admin` — Overview KPIs & Charts, GI Moderation, Sellers & All Orders |

Once signed in, use the **Quick Switch Role (Demo)** menu inside the header account pill to jump between Customer, Seller, and Super Admin in one click during live demos.

## Documentation & Features

See **[FEATURES_AND_DOCS.md](./FEATURES_AND_DOCS.md)** for complete technical architecture, role matrix, AI integration details, security rules, and a 3-minute hackathon pitch script — or visit **`/docs`** inside the running app!

## Production Build & Vercel Deployment

```bash
npm run build
npm run preview
```

`vercel.json` is pre-configured for client-side React Router SPA rewrites (`/sell`, `/shop/:slug`, `/product/:id`).
