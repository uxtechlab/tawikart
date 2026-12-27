import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Store,
  ShieldCheck,
  Mail,
  Lock,
  Phone,
  MapPin,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SELLER_DISTRICTS } from '../data/constants';
import { getHomePathForRole } from '../services/authService';
import BrandLogo from './BrandLogo';

const DEMO_CARDS = [
  {
    role: 'customer',
    email: 'customer@tawikart.in',
    pass: 'demo123',
    icon: User,
    accent: 'border-orange-200 bg-orange-50/70 hover:border-[#C2410C] hover:bg-orange-50',
    badge: 'bg-[#C2410C] text-white',
    iconBg: 'bg-white text-[#C2410C]',
  },
  {
    role: 'seller',
    email: 'seller@tawikart.in',
    pass: 'demo123',
    icon: Store,
    accent: 'border-emerald-200 bg-emerald-50/70 hover:border-[#065F46] hover:bg-emerald-50',
    badge: 'bg-[#065F46] text-white',
    iconBg: 'bg-white text-[#065F46]',
  },
  {
    role: 'admin',
    email: 'admin@tawikart.in',
    pass: 'admin123',
    icon: ShieldCheck,
    accent: 'border-stone-300 bg-stone-100/80 hover:border-[#1C1917] hover:bg-stone-100',
    badge: 'bg-[#1C1917] text-amber-200',
    iconBg: 'bg-white text-[#1C1917]',
  },
];

export default function LoginPanel({ nextPath = null, onSuccess = null, embedded = false }) {
  const { t, language, loginWithEmail, loginAsDemoRole, registerAccount } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('customer@tawikart.in');
  const [password, setPassword] = useState('demo123');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [signupRole, setSignupRole] = useState('customer');
  const [shopName, setShopName] = useState('');
  const [district, setDistrict] = useState('Jammu');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const finishLogin = (user) => {
    const destination = nextPath || getHomePathForRole(user.role);
    if (onSuccess) onSuccess(user);
    navigate(destination, { replace: false });
  };

  const handleQuickDemo = (role) => {
    setError('');
    const user = loginAsDemoRole(role);
    if (user) finishLogin(user);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'signin') {
      const res = loginWithEmail(email, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      finishLogin(res.user);
    } else {
      const res = registerAccount({
        name,
        email,
        password,
        role: signupRole,
        phone,
        shopName,
        district,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      finishLogin(res.user);
    }
  };

  const roleLabel = (role) => {
    if (role === 'admin') return t.roleAdmin;
    if (role === 'seller') return t.roleSeller;
    return t.roleCustomer;
  };

  const roleDesc = (role) => {
    if (role === 'admin') return t.roleAdminDesc;
    if (role === 'seller') return t.roleSellerDesc;
    return t.roleCustomerDesc;
  };

  return (
    <div className={embedded ? 'space-y-5' : 'mx-auto w-full max-w-4xl space-y-6'}>
      {!embedded && (
        <div className="text-center space-y-2">
          <div className="inline-flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl">
            {t.loginTitle}
          </h1>
          <p className="mx-auto max-w-lg text-sm text-stone-600">{t.loginSubtitle}</p>
        </div>
      )}

      {/* 1-Click Demo Role Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-500">
          <Sparkles className="h-3.5 w-3.5 text-[#C2410C]" />
          {t.quickDemoHeading}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {DEMO_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.role}
                type="button"
                onClick={() => handleQuickDemo(card.role)}
                className={`group flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all shadow-2xs active:scale-[0.99] ${card.accent}`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-2xs ${card.iconBg}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${card.badge}`}>
                    {roleLabel(card.role)}
                  </span>
                </div>
                <p className="mt-2.5 text-xs font-medium leading-snug text-stone-700">
                  {roleDesc(card.role)}
                </p>
                <div className="mt-2.5 w-full rounded-lg bg-white/80 px-2 py-1 font-mono text-[10.5px] text-stone-600 truncate">
                  {card.email} • {card.pass}
                </div>
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1C1917] group-hover:translate-x-0.5 transition-transform">
                  {t.signIn}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Email / Password Sign In & Create Account Form */}
      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 grid grid-cols-2 rounded-2xl bg-[#FAF9F6] p-1 border border-stone-200">
          <button
            type="button"
            onClick={() => { setMode('signin'); setError(''); }}
            className={`rounded-xl py-2 text-xs font-bold transition-colors ${
              mode === 'signin' ? 'bg-[#1C1917] text-white shadow-2xs' : 'text-stone-600 hover:text-[#1C1917]'
            }`}
          >
            {t.signIn}
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); setEmail(''); setPassword(''); }}
            className={`rounded-xl py-2 text-xs font-bold transition-colors ${
              mode === 'signup' ? 'bg-[#1C1917] text-white shadow-2xs' : 'text-stone-600 hover:text-[#1C1917]'
            }`}
          >
            {t.createAccount}
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-stone-700">{t.fullNameLabel}</label>
                  <div className="relative mt-1">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Jamwal"
                      className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] py-2 pl-9 pr-3 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-700">{t.signUpRoleLabel}</label>
                  <div className="mt-1 grid grid-cols-2 gap-1.5">
                    {['customer', 'seller'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSignupRole(r)}
                        className={`rounded-xl border py-2 text-xs font-bold transition-colors ${
                          signupRole === r
                            ? r === 'seller'
                              ? 'border-[#065F46] bg-emerald-50 text-[#065F46]'
                              : 'border-[#C2410C] bg-orange-50 text-[#C2410C]'
                            : 'border-stone-200 bg-[#FAF9F6] text-stone-600'
                        }`}
                      >
                        {roleLabel(r)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {signupRole === 'seller' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-stone-700">{t.shopNameLabel}</label>
                    <div className="relative mt-1">
                      <Store className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        type="text"
                        required
                        value={shopName}
                        onChange={(e) => setShopName(e.target.value)}
                        placeholder="e.g., Akhnoor Pottery House"
                        className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] py-2 pl-9 pr-3 text-xs text-[#1C1917] focus:border-[#065F46] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-stone-700">{t.sellerDistrictLabel}</label>
                    <div className="relative mt-1">
                      <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] py-2 pl-9 pr-3 text-xs font-medium text-[#1C1917] focus:border-[#065F46] focus:bg-white focus:outline-none"
                      >
                        {SELLER_DISTRICTS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.label[language] || d.label.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-stone-700">{t.customerPhone}</label>
                <div className="relative mt-1">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="919999999999"
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] py-2 pl-9 pr-3 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <p className="text-[11px] text-stone-500">{t.adminSignupNote}</p>
            </>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-stone-700">{t.emailLabel}</label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@tawikart.in"
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] py-2 pl-9 pr-3 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">{t.passwordLabel}</label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] py-2 pl-9 pr-9 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C2410C] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#9A3412] transition-colors"
          >
            {mode === 'signin' ? t.signIn : t.createAccount}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </section>
    </div>
  );
}
