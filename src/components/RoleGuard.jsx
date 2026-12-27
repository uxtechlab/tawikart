import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert, User, Store, ShieldCheck, ArrowLeft, LogIn } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function RoleGuard({ allowedRoles, children }) {
  const { t, currentUser, loginAsDemoRole } = useStore();
  const location = useLocation();

  if (currentUser && allowedRoles.includes(currentUser.role)) {
    return children;
  }

  const primaryRole = allowedRoles[0];
  const roleLabel = (role) => {
    if (role === 'admin') return t.roleAdmin;
    if (role === 'seller') return t.roleSeller;
    return t.roleCustomer;
  };
  const RoleIcon =
    primaryRole === 'admin' ? ShieldCheck : primaryRole === 'seller' ? Store : User;

  return (
    <main className="mx-auto max-w-lg px-4 py-14 text-center">
      <div className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#C2410C]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-extrabold text-[#1C1917]">{t.accessRestricted}</h1>
        <p className="text-sm text-stone-600">{t.accessRestrictedSub}</p>

        <div className="flex flex-col gap-2 pt-2">
          {allowedRoles.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => loginAsDemoRole(role)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C2410C] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#9A3412] transition-colors"
            >
              <RoleIcon className="h-4 w-4" />
              {t.switchToRole(roleLabel(role))}
            </button>
          ))}

          <Link
            to={`/login?next=${encodeURIComponent(location.pathname)}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-stone-300 bg-[#FAF9F6] px-5 py-2.5 text-xs font-bold text-[#1C1917] hover:bg-stone-100"
          >
            <LogIn className="h-3.5 w-3.5" />
            {t.signIn} / {t.createAccount}
          </Link>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-1 pt-1 text-xs font-semibold text-stone-500 hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.backToMarketplace}
          </Link>
        </div>
      </div>
    </main>
  );
}
