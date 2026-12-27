import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Store,
  ShieldCheck,
  ChevronDown,
  LogOut,
  LogIn,
  LayoutDashboard,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getHomePathForRole } from '../services/authService';

export default function AccountMenu() {
  const { t, currentUser, openLoginModal, loginAsDemoRole, logout } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  if (!currentUser) {
    return (
      <button
        type="button"
        onClick={() => openLoginModal(null)}
        className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-[#1C1917] hover:border-[#C2410C] hover:text-[#C2410C] transition-colors whitespace-nowrap"
      >
        <LogIn className="h-3.5 w-3.5" />
        <span>{t.signIn}</span>
      </button>
    );
  }

  const RoleIcon =
    currentUser.role === 'admin'
      ? ShieldCheck
      : currentUser.role === 'seller'
      ? Store
      : User;

  const badgeTone =
    currentUser.role === 'admin'
      ? 'bg-[#1C1917] text-amber-200 border-[#1C1917]'
      : currentUser.role === 'seller'
      ? 'bg-emerald-50 text-[#065F46] border-emerald-200'
      : 'bg-orange-50 text-[#C2410C] border-orange-200';

  const portalLabel =
    currentUser.role === 'admin'
      ? t.adminConsole
      : currentUser.role === 'seller'
      ? t.sellerPortal
      : t.myAccount;

  const handleSwitchRole = (role) => {
    const user = loginAsDemoRole(role);
    setOpen(false);
    if (user) navigate(getHomePathForRole(user.role));
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${badgeTone}`}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <RoleIcon className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden sm:inline max-w-[92px] truncate">
          {currentUser.name.split(' ')[0]}
        </span>
        <ChevronDown className="h-3 w-3 opacity-80 shrink-0" />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-tk-scale absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl z-50"
        >
          <div className="border-b border-stone-100 bg-[#FAF9F6] px-4 py-3">
            <div className="truncate text-xs font-extrabold text-[#1C1917]">
              {currentUser.name}
            </div>
            <div className="truncate text-[11px] text-stone-500">{currentUser.email}</div>
            <span className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-700 ring-1 ring-stone-200">
              {currentUser.role === 'admin'
                ? t.roleAdmin
                : currentUser.role === 'seller'
                ? t.roleSeller
                : t.roleCustomer}
            </span>
          </div>

          <div className="p-1.5 space-y-0.5">
            <Link
              to={getHomePathForRole(currentUser.role)}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#1C1917] hover:bg-stone-100"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-[#C2410C]" />
              {portalLabel}
            </Link>
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
            >
              <LogIn className="h-3.5 w-3.5 text-stone-400" />
              {t.signIn} / {t.createAccount}
            </Link>
          </div>

          {/* 1-Click Quick Role Switcher for Hackathon Stage */}
          <div className="border-t border-stone-100 px-3 py-2.5">
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
              {t.quickRoleSwitch}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {[
                { role: 'customer', label: t.roleCustomer, icon: User },
                { role: 'seller', label: t.roleSeller, icon: Store },
                { role: 'admin', label: 'Admin', icon: ShieldCheck },
              ].map((item) => {
                const Icon = item.icon;
                const active = currentUser.role === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => handleSwitchRole(item.role)}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-1.5 text-[10px] font-bold transition-colors ${
                      active
                        ? 'border-[#C2410C] bg-orange-50 text-[#C2410C]'
                        : 'border-stone-200 bg-[#FAF9F6] text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="truncate max-w-full">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-stone-100 p-1.5">
            <button
              type="button"
              onClick={() => {
                logout();
                setOpen(false);
                navigate('/');
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.signOut}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
