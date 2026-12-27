import { demoHash } from '../data/seedAuth';
import { slugify } from '../utils/format';

/**
 * Local demo auth adapter.
 * Keeps auth operations isolated behind a clean contract so Supabase/Firebase Auth
 * can be dropped in later without refactoring UI components.
 */
export function authenticateUser(users, email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    return { ok: false, error: 'No account found with that email.' };
  }
  if (user.passwordHash !== demoHash(password)) {
    return { ok: false, error: 'Incorrect password. Try demo123 (or admin123 for Admin).' };
  }
  return { ok: true, user: stripSecret(user) };
}

export function registerDemoUser(users, { name, email, password, role, phone, shopName, district }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  if (!name || String(name).trim().length < 2) {
    return { ok: false, error: 'Enter your full name.' };
  }
  if (!password || String(password).length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' };
  }
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  // Strictly block self-registration as Super Admin (RBAC rule)
  const safeRole = role === 'seller' ? 'seller' : 'customer';
  const cleanShop = safeRole === 'seller' ? (shopName || `${name}'s Shop`).trim() : undefined;
  const newUser = {
    id: `user-${Date.now()}`,
    role: safeRole,
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash: demoHash(password),
    phone: String(phone || '').trim(),
    address: '',
    district: district || 'Jammu',
    ...(safeRole === 'seller'
      ? {
          shopName: cleanShop,
          sellerSlug: slugify(cleanShop),
        }
      : {}),
    createdAt: new Date().toISOString(),
  };

  return { ok: true, rawUser: newUser, user: stripSecret(newUser) };
}

export function stripSecret(user) {
  if (!user) return null;
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

export function getHomePathForRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'seller') return '/seller';
  return '/account';
}
