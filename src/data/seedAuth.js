import { slugify } from '../utils/format';

export const DEMO_PASSWORD_MAP = {
  'customer@tawikart.in': 'demo123',
  'seller@tawikart.in': 'demo123',
  'admin@tawikart.in': 'admin123',
};

// Simple non-cryptographic hash solely for local offline hackathon demo state.
export function demoHash(str) {
  let h = 5381;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h = ((h << 5) + h) ^ s.charCodeAt(i);
  }
  return `demo_${(h >>> 0).toString(16)}`;
}

export const SEED_USERS = [
  {
    id: 'user-customer-demo',
    role: 'customer',
    name: 'Aarav Sharma',
    email: 'customer@tawikart.in',
    passwordHash: demoHash('demo123'),
    phone: '9876543210',
    address: '42-B Gandhi Nagar, Jammu, J&K 180004',
    district: 'Jammu',
    createdAt: '2026-10-12T08:00:00.000Z',
  },
  {
    id: 'user-seller-demo',
    role: 'seller',
    name: 'Meenakshi Dogra',
    email: 'seller@tawikart.in',
    passwordHash: demoHash('demo123'),
    phone: '919999999999',
    address: 'Raghunath Bazaar, Jammu, J&K 180001',
    shopName: 'Ramnagar Kaladi House',
    sellerSlug: slugify('Ramnagar Kaladi House'),
    district: 'Udhampur',
    createdAt: '2026-09-04T08:00:00.000Z',
  },
  {
    id: 'user-admin-demo',
    role: 'admin',
    name: 'Vikramjit Raina',
    email: 'admin@tawikart.in',
    passwordHash: demoHash('admin123'),
    phone: '919999999999',
    address: 'TawiKart HQ, Bahu Plaza, Jammu, J&K 180012',
    district: 'Jammu',
    createdAt: '2026-08-01T08:00:00.000Z',
  },
];

export const SEED_SELLER_META = {
  'tawikart-originals': { verified: true, suspended: false, isHouseBrand: true, joinedAt: '2026-08-01' },
  'basohli-kala-kendra': { verified: true, suspended: false, joinedAt: '2026-08-15' },
  'neelkanth-pahadi-farms': { verified: true, suspended: false, joinedAt: '2026-08-22' },
  'ramnagar-kaladi-house': { verified: true, suspended: false, joinedAt: '2026-09-04' },
  'chenab-valley-apiaries': { verified: true, suspended: false, joinedAt: '2026-09-10' },
  'pir-panjal-woodcraft': { verified: true, suspended: false, joinedAt: '2026-09-18' },
  'pampore-heritage-kesar': { verified: true, suspended: false, joinedAt: '2026-09-25' },
  'zaina-kadal-loom-guild': { verified: true, suspended: false, joinedAt: '2026-10-01' },
  'chenab-orchards-kishtwar': { verified: true, suspended: false, joinedAt: '2026-10-05' },
  'raghunath-heritage-masale': { verified: true, suspended: false, joinedAt: '2026-10-09' },
  'tawi-handloom-collective': { verified: false, suspended: false, joinedAt: '2026-10-14' },
  'nigeen-walnut-carvers': { verified: true, suspended: false, joinedAt: '2026-10-19' },
  'banihal-mountain-naturals': { verified: false, suspended: false, joinedAt: '2026-10-22' },
};
