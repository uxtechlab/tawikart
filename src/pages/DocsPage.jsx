import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  ShieldCheck,
  Store,
  CreditCard,
  Globe,
  Cpu,
  MessageSquareText,
  Lock,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function DocsPage() {
  const { t, products, orders, loginAsDemoRole } = useStore();
  const giCount = products.filter((p) => p.isGITagged).length;
  const originalsCount = products.filter((p) => p.isHouseBrand || p.sellerSlug === 'tawikart-originals').length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <section className="rounded-3xl border border-stone-200 bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#1C1917] p-6 text-white shadow-md sm:p-8">
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.backToMarketplace}
        </Link>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <BookOpen className="h-3.5 w-3.5" />
              Documentation &amp; Features
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              TawiKart Architecture &amp; Live Guide
            </h1>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              Complete hackathon &amp; engineering guide covering multi-role auth, GI verification, TawiKart Originals (Amazon Basics–style house brand), Gemini AI Seller Studio, customer AI chatbot, and Razorpay/UPI/WhatsApp payments.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-black/25 px-3.5 py-2.5 text-center ring-1 ring-white/15">
              <div className="text-xl font-extrabold text-amber-200 tabular-nums">{products.length}</div>
              <div className="text-[10.5px] text-white/80">Products</div>
            </div>
            <div className="rounded-2xl bg-black/25 px-3.5 py-2.5 text-center ring-1 ring-white/15">
              <div className="text-xl font-extrabold text-emerald-200 tabular-nums">{giCount}</div>
              <div className="text-[10.5px] text-white/80">GI-Tagged</div>
            </div>
            <div className="rounded-2xl bg-black/25 px-3.5 py-2.5 text-center ring-1 ring-white/15">
              <div className="text-xl font-extrabold text-white tabular-nums">{originalsCount}</div>
              <div className="text-[10.5px] text-white/80">Originals</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            icon: Store,
            color: 'text-[#C2410C] bg-orange-50',
            title: 'TawiKart Originals & Artisans',
            points: [
              'Platform-owned house brand curated by Super Admin (Amazon Basics style)',
              'Dedicated mini-storefronts at /shop/:sellerSlug with Copy Shop Link',
              'Clear shop name badges on every card, modal & cart line item',
            ],
          },
          {
            icon: ShieldCheck,
            color: 'text-[#065F46] bg-emerald-50',
            title: 'GI-Tag Heritage Workflow',
            points: [
              'Basohli Art, Pashmina, Papier-Mâché, Sozni, Kani, Silk Carpet & Mushkbudji',
              'New seller GI claims launch live with "GI Pending Review" status',
              'Super Admin approves or revokes GI seals in 1 click',
            ],
          },
          {
            icon: Sparkles,
            color: 'text-amber-700 bg-amber-50',
            title: 'Gemini AI Seller Studio',
            points: [
              'Snap-to-Listing photo vision + Voice-to-Listing (hi-IN / en-IN)',
              'Auto-writes English, हिंदी & डोगरी titles, descriptions & social caption',
              'Stage-safe 1-click demo presets & Demo Fallback if offline',
            ],
          },
          {
            icon: MessageSquareText,
            color: 'text-[#065F46] bg-emerald-50',
            title: 'Customer AI Shopping Chatbot',
            points: [
              'Budget & district search ("Jammu gifts under ₹1,500")',
              'Live order tracking inside chat ("Track order #TK-860114")',
              'TawiKart Originals discovery, persistent chat & Add to Cart',
            ],
          },
          {
            icon: CreditCard,
            color: 'text-[#1D4ED8] bg-blue-50',
            title: 'Razorpay, UPI QR & WhatsApp',
            points: [
              'Razorpay Checkout.js Test Mode + server-side /api/razorpay/* bridge',
              'Dynamic SVG UPI QR (qrcode.react) + copy VPA & mobile deep-link',
              'Combined WhatsApp order + per-seller split messages',
            ],
          },
          {
            icon: Globe,
            color: 'text-[#1C1917] bg-stone-100',
            title: 'Full Trilingual Localization',
            points: [
              '100% symmetric UI strings across English, हिंदी & डोगरी',
              'Devanagari Dogri rendering with Noto Sans Devanagari font',
              'Instant live toggle across Marketplace, Portals & Checkout',
            ],
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-2xs space-y-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-extrabold text-[#1C1917]">{card.title}</h2>
              <ul className="space-y-1.5 text-xs text-stone-600 leading-relaxed">
                {card.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#065F46]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {/* Demo Roles & Instant Launch */}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#1C1917]">Demo Accounts &amp; RBAC Matrix</h2>
            <p className="text-xs text-stone-500">Click any button to jump straight into that portal.</p>
          </div>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-700 tabular-nums">
            {orders.length} seeded &amp; live orders
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
              <tr>
                <th className="py-2.5 pr-3">Role</th>
                <th className="py-2.5 pr-3">Email</th>
                <th className="py-2.5 pr-3">Password</th>
                <th className="py-2.5 pr-3">Route</th>
                <th className="py-2.5">Launch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {[
                { role: 'customer', label: 'Customer', email: 'customer@tawikart.in', pass: 'demo123', to: '/account' },
                { role: 'seller', label: 'Seller', email: 'seller@tawikart.in', pass: 'demo123', to: '/seller' },
                { role: 'admin', label: 'Super Admin', email: 'admin@tawikart.in', pass: 'admin123', to: '/admin' },
              ].map((row) => (
                <tr key={row.role}>
                  <td className="py-3 pr-3 font-extrabold text-[#1C1917]">{row.label}</td>
                  <td className="py-3 pr-3 font-mono text-stone-700">{row.email}</td>
                  <td className="py-3 pr-3 font-mono text-stone-700">{row.pass}</td>
                  <td className="py-3 pr-3 font-mono text-[#065F46]">{row.to}</td>
                  <td className="py-3">
                    <Link
                      to={row.to}
                      onClick={() => loginAsDemoRole(row.role)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#C2410C] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#9A3412]"
                    >
                      Open
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* AI + Security Notes */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#1C1917]">
            <Cpu className="h-4.5 w-4.5 text-[#C2410C]" />
            Gemini AI Configuration
          </div>
          <p className="text-xs leading-relaxed text-stone-600">
            Default model is <code className="rounded bg-stone-100 px-1.5 py-0.5">gemini-3.5-flash-lite</code> (official replacement for deprecated <code className="rounded bg-stone-100 px-1.5 py-0.5">gemini-2.5-flash</code>). Uses strict JSON <code className="rounded bg-stone-100 px-1.5 py-0.5">responseSchema</code> with zero deprecated sampling parameters. Configure <code className="rounded bg-stone-100 px-1.5 py-0.5">VITE_GEMINI_API_KEY</code> in <code className="rounded bg-stone-100 px-1.5 py-0.5">.env</code> or inside the Settings modal.
          </p>
        </div>

        <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#1C1917]">
            <Lock className="h-4.5 w-4.5 text-[#065F46]" />
            Payment &amp; Auth Security Rules
          </div>
          <p className="text-xs leading-relaxed text-stone-600">
            Only the publishable Razorpay Key ID (<code className="rounded bg-stone-100 px-1.5 py-0.5">VITE_RAZORPAY_KEY_ID</code>) ships to browsers. <code className="rounded bg-stone-100 px-1.5 py-0.5">RAZORPAY_KEY_SECRET</code> belongs strictly in Vercel server env vars powering <code className="rounded bg-stone-100 px-1.5 py-0.5">api/razorpay/create-order.js</code> and <code className="rounded bg-stone-100 px-1.5 py-0.5">verify.js</code>. Self-signup blocks the Super Admin role.
          </p>
        </div>
      </section>
    </main>
  );
}
