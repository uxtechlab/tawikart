# TawiKart — Complete Features & Technical Documentation

> **Jammu & Kashmir's Own Hyperlocal E-Commerce Marketplace & AI Seller Studio**
> Built with React (Vite), Tailwind CSS v4, `lucide-react`, `recharts`, `qrcode.react`, Google Gemini API, and Razorpay Checkout.

---

## 1. Platform Overview

**TawiKart** empowers Jammu & Kashmir artisans, Pahadi farmers, and family retail shops to sell directly to local buyers and tourists — combining Amazon-style discovery clarity, **GI-Tagged authenticity workflows**, **trilingual UX (English | हिंदी | डोगरी)**, **AI-powered listing creation**, **customer AI shopping chatbot**, and **frictionless Razorpay + UPI QR + WhatsApp checkout**.

### Key Highlights
- **21 Pre-Seeded Authentic J&K Products** across **9 districts** and **5 categories**, including **15+ GI-Tagged heritage items** and **TawiKart Originals** (Amazon Basics–style house-brand products curated & managed directly by **Super Admin**).
- **Zero External Backend Required:** Runs completely offline-resilient via React Context + `localStorage`, with optional drop-in **Vercel Serverless Functions** (`api/razorpay/*`) for server-side HMAC-SHA256 Razorpay order verification.
- **Full Trilingual Localization:** 100% symmetric UI and catalog translation across **English**, **हिंदी**, and **डोगरी** (Devanagari script).
- **Multi-Role Demo Auth:** 1-click sign-in and quick role switching between **Customer**, **Seller**, and **Super Admin**.

---

## 2. Role Matrix & Demo Credentials

Visit `/login` (or click **Sign In** in the header) for **1-Click Demo Login** cards or email/password sign-in:

| Role | Name | Email | Password | Primary Route | Permissions & Capabilities |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Guest** | Anonymous | — | — | `/` | Browse marketplace, filter/search, GI showcase, wishlist, cart, AI Chatbot, checkout |
| **Customer** | Aarav Sharma | `customer@tawikart.in` | `demo123` | `/account` | Track personal orders & fulfillment statuses, manage wishlist, save default delivery address/phone (auto-prefills Cart) |
| **Seller** | Meenakshi Dogra (*Ramnagar Kaladi House*) | `seller@tawikart.in` | `demo123` | `/seller` (`/sell`) | AI Seller Studio (Snap-to-Listing + Voice-to-Listing), My Listings (stock stepper, status pills, edit/delete), Incoming Orders (status updates + WhatsApp buyer reply), Recharts Revenue Analytics, Shop Profile |
| **Super Admin** | Vikramjit Raina | `admin@tawikart.in` | `admin123` | `/admin` | Platform KPIs & Recharts charts (District GMV + Payment Mix), **TawiKart Originals** house-brand product creator (with AI draft + online image URL support), GI-Tag Approval/Revocation, Hide/Restore/Delete any listing, Seller Verify/Suspend, All Orders fulfillment console, Platform Settings |

> **RBAC Note:** Public Sign-Up allows creating **Customer** or **Seller** accounts only — **Super Admin** self-registration is blocked.

---

## 3. Complete Feature Breakdown

### A. Buyer Marketplace (`/`)
- **Two-Row Responsive Header:** Brand logo, live search bar (`/` shortcut), AI Status pill (`Live Gemini` / `Demo Mode`), Wishlist badge, Orders badge, Unified Account & Quick Role Switcher, Cart trigger, quick district links, Language Toggle (`EN | हिंदी | डोगरी`), AI Chatbot button, and Seller Portal CTA.
- **Mobile Bottom Navigation Bar:** Fixed safe-area bar on phones (`Home`, `Saved`, `Sell AI`, `AI Chat`, `Cart`).
- **Editorial Heritage Hero Banner:** Custom J&K craft visual with high-contrast scrim, quick stats, and scrollable **Shop by District** pill bar (`All Districts`, `Jammu`, `Udhampur`, `Kathua (Basohli)`, `Bhaderwah`, `Ramban`, `Rajouri`, `Srinagar`, `Pulwama`, `Kishtwar`).
- **Curated Marketplace Spotlights:**
  - **TawiKart Originals** (Amazon Basics–style Super Admin house-brand strip with dark/gold seal)
  - **Popular Bestsellers** (highest-rated & most-reviewed J&K picks)
  - **GI-Tagged Heritage Picks** (verified Geographic Indication products strip)
- **Full Catalog Grid:** Category pills (`All`, `Handicrafts`, `Spices & Honey`, `Local Food & Dairy`, `Handloom`, `Dry Fruits`), **GI-Tagged Only** toggle, price/rating sorting, and clear **Shop Name** + **TawiKart Original** badges on every card.
- **Product Detail Modal & Deep-Links (`/product/:id`):** Multilingual title, description, highlights, origin story, GI seal, clickable seller storefront link, share link button, quantity stepper, **Add to Cart**, and **Buy on WhatsApp**.
- **Seller Mini-Storefront (`/shop/:sellerSlug`):** Dedicated artisan/house-brand storefront with district badge, verified seal, GI/rating stats, **Copy Shop Link**, direct WhatsApp chat, and full shop catalog.

### B. Checkout & Payments (Cart Drawer)
Three seamless checkout modes in a single slide-over drawer:
1. **Razorpay Checkout (`rzp_test_...`):** Dynamically loads `checkout.razorpay.com/v1/checkout.js`. Works directly in Vite client-side Test Mode (`Test UPI: success@razorpay`) and upgrades automatically to **server-side Order Creation + HMAC-SHA256 Signature Verification** when `/api/razorpay/*` + `RAZORPAY_KEY_SECRET` are deployed on Vercel. Includes a stage-safe **Simulate Test Payment (Demo)** fallback.
2. **Order on WhatsApp:** Generates a formatted `https://wa.me/` message with itemized lines, total in ₹, order ref, and customer delivery details — plus a collapsible **Order separately per seller** breakdown when the cart spans multiple shops.
3. **Pay via UPI QR:** Renders a live scannable SVG QR code via `qrcode.react` encoding `upi://pay?pa=...&pn=TawiKart&am=...&cu=INR&tn=...`, one-click UPI ID copy, mobile deep-link, and **I've Paid — Save Order** confirmation.

### C. AI Seller Studio (`/seller` & `/sell`)
- **Snap-to-Listing (Multimodal Vision):** Upload or capture via phone camera (`accept="image/*" capture="environment"`), auto-compressed via HTML5 Canvas before storing in `localStorage`. Sends base64 image to Gemini expecting strict JSON (`title_en`, `title_hi`, `title_dogri`, `description_en`, `description_hi`, `description_dogri`, `category`, `suggestedPriceINR`, `district`, `unit`, `isGITagged`, `tags`, `socialCaption`).
- **Voice-to-Listing:** Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with `HI-IN` / `EN-IN` toggle turns spoken shopkeeper pitches into structured trilingual listings.
- **Stage-Safe Demo Presets:** 3 one-click buttons (*Udhampur Kaladi Photo*, *Basohli Painting Photo*, *Voice: Bhaderwah Rajma*) ensure live hackathon demos never stall.
- **Instant Live Publishing & GI Review:** New listings publish live immediately on `/` while GI claims automatically appear as **GI Pending Review** inside **Super Admin → Moderation & GI**.
- **Online Image URL Support:** Both Seller Studio and Super Admin's **TawiKart Originals** creator accept either uploaded/camera photos OR direct `https://` online image URLs with styled fallback protection.

### D. Upgraded AI Customer Chatbot (`AIConcierge.jsx`)
- **Natural-Language Discovery:** Handles budget limits (*"Authentic Jammu gifts under ₹1,500"*), districts (*"What is famous in Basohli?"*), categories, and comparisons (*"Best winter dry fruits from J&K"*).
- **Live Order Tracking in Chat:** Understands order-ID lookups (*"Track order #TK-841209"*) and summarizes status directly from `orders` state.
- **House Brand & GI Filtering:** Recognizes *"Show TawiKart Originals"* or *"GI-tagged handicrafts"* and returns clickable cards with **Add to Cart**, **View**, and **Open Shop** actions.
- **Persistent Chat History:** Conversations persist in `localStorage` with a one-click **Clear Chat** button and live `Gemini Live` / `Demo Mode` indicator.

### E. Super Admin Console & TawiKart Originals (`/admin`)
- **Overview KPIs & Charts (`recharts`):** GMV (₹), Total Orders, Active Sellers, GI Pending count, District Revenue BarChart, and Payment Methods Donut.
- **TawiKart Originals (Amazon Basics–Style House Brand):** Dedicated tab to create, feature, AI-draft (via Gemini!), and manage platform-owned products sold directly by **`TawiKart Originals`** (`/shop/tawikart-originals`).
- **Moderation & GI Verification:** Filter (`All`, `GI Pending`, `GI-Verified`, `Hidden`), 1-click **Approve GI**, **Revoke GI**, **Hide / Restore**, and **Delete** on any product across the marketplace.
- **Seller Management:** View every J&K shop's listings, GI count, and revenue; toggle **Verify / Unverify** and **Suspend / Activate** (suspended sellers' products automatically disappear from `/`).
- **All Orders Fulfillment Console:** Filter by `Razorpay`, `UPI QR`, or `WhatsApp` and update order fulfillment status inline (`New` → `Packed` → `Shipped` → `Delivered`).

---

## 4. Architecture & Folder Structure

```text
├── api/razorpay/
│   ├── create-order.js        # Server-side Razorpay Order creation (Vercel Serverless)
│   └── verify.js              # Server-side HMAC-SHA256 signature verification
├── public/images/             # 16 local offline-safe J&K product & hero images
├── src/
│   ├── components/
│   │   ├── AccountMenu.jsx    # Header role pill + 1-click Quick Role Switcher
│   │   ├── AIConcierge.jsx    # Upgraded customer AI chatbot (recommendations + order lookup)
│   │   ├── BrandLogo.jsx      # Custom TawiKart SVG emblem
│   │   ├── CartDrawer.jsx     # 3-tab checkout (Cart / Razorpay / UPI QR) + WA split
│   │   ├── FilterBar.jsx      # Categories, GI-only toggle, sorting
│   │   ├── Footer.jsx         # District links, Docs link, Settings launcher
│   │   ├── HeroBanner.jsx     # Editorial hero + scrollable District pill bar
│   │   ├── LoginModal.jsx     # Modal wrapper around LoginPanel
│   │   ├── LoginPanel.jsx     # 3 one-click demo role cards + Sign In / Sign Up
│   │   ├── MobileBottomNav.jsx# Fixed mobile navigation bar
│   │   ├── Navbar.jsx         # Two-row Amazon-style header
│   │   ├── OrdersDrawer.jsx   # Local order history drawer
│   │   ├── ProductCard.jsx    # GI seal, TawiKart Original badge, shop link, fallback guard
│   │   ├── ProductModal.jsx   # Localized detail modal + Share + Buy on WA
│   │   ├── RoleGuard.jsx      # Route guard with 1-click switch to required demo role
│   │   ├── SettingsModal.jsx  # Gemini API key/model, Demo toggle, Razorpay Key ID, WA/UPI
│   │   ├── ToastContainer.jsx # Animated toast notifications
│   │   └── WishlistDrawer.jsx # Saved items drawer
│   ├── context/
│   │   └── StoreContext.jsx   # Central state, RBAC, moderation, orders & localStorage sync
│   ├── data/
│   │   ├── constants.js       # Districts, categories, models, demo presets
│   │   ├── seedAuth.js        # 3 seeded demo accounts + seller meta registry
│   │   ├── seedOrders.js      # 8 realistic demo J&K orders
│   │   └── seedProducts.js    # 21 authentic J&K products (15 local + 6 online GI items)
│   ├── i18n/
│   │   └── translations.js    # Symmetric EN / HI / DOG UI strings
│   ├── pages/
│   │   ├── AdminPortal.jsx    # Super Admin console + TawiKart Originals manager
│   │   ├── CustomerPortal.jsx # Customer orders, wishlist, default address profile
│   │   ├── DocsPage.jsx       # Interactive in-app /docs guide & feature matrix
│   │   ├── LoginPage.jsx      # Dedicated /login page
│   │   ├── MarketplacePage.jsx# Home with Originals/Popular/GI strips + main grid
│   │   ├── SellerPortal.jsx   # Seller dashboard (AI Studio, Listings, Orders, Analytics)
│   │   ├── SellerStudio.jsx   # Snap-to-Listing & Voice-to-Listing workflow
│   │   └── StorefrontPage.jsx # Dedicated /shop/:sellerSlug storefront
│   ├── services/
│   │   ├── authService.js     # Local demo auth adapter (swappable for Supabase/Firebase)
│   │   ├── geminiService.js   # Gemini REST fetch (gemini-3.5-flash-lite) + fallbacks
│   │   └── razorpayService.js # Dynamic Checkout.js + optional /api/razorpay/* bridge
│   └── utils/
│       └── format.js          # INR formatting, compression, WA/UPI builders
├── .env.example
├── vercel.json                # SPA rewrite excluding /api/*
└── FEATURES_AND_DOCS.md       # This file
```

---

## 5. Gemini AI Integration Details

- **Default Model:** `gemini-3.5-flash-lite` (official replacement for deprecated `gemini-2.5-flash`), switchable in Settings to `gemini-3.6-flash` or `gemini-2.5-flash`.
- **Structured Output:** Uses `generationConfig.responseMimeType = "application/json"` with strict OpenAPI `responseSchema` and omits deprecated sampling parameters (`temperature`, `top_p`, `top_k`) per Gemini 3.5/3.6 guidance.
- **Resilience Guarantee:** If `VITE_GEMINI_API_KEY` is blank, rate-limited, offline, or **Force Demo Mode** is enabled, all three AI flows (`generateListingFromImage`, `generateListingFromVoice`, and `chatWithConcierge`) fall back seamlessly to deterministic local logic so the live pitch never breaks.

---

## 6. Environment Variables & Security

| Variable | Scope | Safe in Browser? | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_GEMINI_API_KEY` | Frontend (optional) | Dev/demo only | Enables live Gemini listing & chatbot calls |
| `VITE_GEMINI_MODEL` | Frontend (optional) | Yes | Defaults to `gemini-3.5-flash-lite` |
| `VITE_RAZORPAY_KEY_ID` | Frontend | Yes (publishable) | Test Key ID (`rzp_test_...`) for Checkout.js |
| `RAZORPAY_KEY_ID` | Server (Vercel only) | Server-side | Used by `api/razorpay/create-order.js` |
| `RAZORPAY_KEY_SECRET` | Server (Vercel only) | **NEVER in `VITE_`** | HMAC-SHA256 verification in `api/razorpay/verify.js` |

> **Security Rule:** `.env` is gitignored. Never commit secrets or expose `RAZORPAY_KEY_SECRET` in frontend code or `VITE_*` variables.

---

## 7. Quick Pitch Script (3-Minute Hackathon Demo)

1. **Marketplace Wow (`/`):** Scroll past the hero banner showing custom J&K imagery, **TawiKart Originals**, **Popular Bestsellers**, and **GI-Tagged Heritage**. Toggle **English → हिंदी → डोगरी** live.
2. **Customer AI Chatbot:** Open **AI Gift Concierge**, ask *"Authentic Jammu gifts under ₹1,500"* or *"Track order #TK-841209"* — add a pick directly to the Cart.
3. **3-Mode Checkout:** Open **Cart**, show **Razorpay Test Checkout**, **Order on WhatsApp** (per-seller split), and **UPI QR**.
4. **AI Seller Studio (`/seller`):** Click **Quick Switch → Seller**, tap the **Udhampur Kaladi Photo** demo preset, inspect generated English/हिंदी/डोगरी copy & social caption, click **Publish to TawiKart**.
5. **Super Admin Governance (`/admin`):** Click **Quick Switch → Admin**, show live Recharts GMV & Payment charts, approve the newly claimed **GI Pending** badge in **Moderation & GI**, and create a house-brand item inside **TawiKart Originals**.
6. **Documentation (`/docs`):** Show judges the live interactive architecture & feature matrix right inside the app!
