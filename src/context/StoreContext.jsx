import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { SEED_PRODUCTS } from '../data/seedProducts';
import { SEED_USERS, SEED_SELLER_META } from '../data/seedAuth';
import { SEED_ORDERS } from '../data/seedOrders';
import { DEFAULT_SETTINGS, DEFAULT_SELLER_PROFILE } from '../data/constants';
import { TRANSLATIONS } from '../i18n/translations';
import { resolveApiKey } from '../services/geminiService';
import { authenticateUser, registerDemoUser, stripSecret } from '../services/authService';
import { slugify } from '../utils/format';

const STORAGE_KEYS = {
  products: 'tawikart_products_v1',
  cart: 'tawikart_cart_v1',
  wishlist: 'tawikart_wishlist_v1',
  orders: 'tawikart_orders_v1',
  language: 'tawikart_lang_v1',
  settings: 'tawikart_settings_v1',
  sellerProfile: 'tawikart_seller_profile_v1',
  users: 'tawikart_users_v1',
  session: 'tawikart_session_v1',
  sellerMeta: 'tawikart_seller_meta_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`localStorage write failed for ${key}:`, err);
    return false;
  }
}

function normalizeProducts(list) {
  return (list || []).map((p) => ({
    ...p,
    moderationStatus: p.moderationStatus || 'approved',
    giReviewStatus: p.giReviewStatus || (p.isGITagged ? 'approved' : 'none'),
  }));
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.products, null);
    return normalizeProducts(Array.isArray(saved) && saved.length > 0 ? saved : SEED_PRODUCTS);
  });

  const [users, setUsers] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.users, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : SEED_USERS;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.session, null);
    return saved && saved.email ? saved : null;
  });

  const [sellerMeta, setSellerMeta] = useState(() => ({
    ...SEED_SELLER_META,
    ...readStorage(STORAGE_KEYS.sellerMeta, {}),
  }));

  const [cart, setCart] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.cart, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [wishlist, setWishlist] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.wishlist, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [orders, setOrders] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.orders, null);
    return Array.isArray(saved) ? saved : SEED_ORDERS;
  });

  const [language, setLanguage] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.language, 'en');
    return ['en', 'hi', 'dog'].includes(saved) ? saved : 'en';
  });

  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage(STORAGE_KEYS.settings, {}),
  }));

  const [sellerProfile, setSellerProfile] = useState(() => ({
    ...DEFAULT_SELLER_PROFILE,
    ...readStorage(STORAGE_KEYS.sellerProfile, {}),
  }));

  // Global marketplace search/filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All Districts');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [giOnly, setGiOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  // Overlay drawers/modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginNextPath, setLoginNextPath] = useState(null);

  const [toasts, setToasts] = useState([]);

  useEffect(() => { writeStorage(STORAGE_KEYS.products, products); }, [products]);
  useEffect(() => { writeStorage(STORAGE_KEYS.users, users); }, [users]);
  useEffect(() => {
    if (currentUser) writeStorage(STORAGE_KEYS.session, currentUser);
    else {
      try { localStorage.removeItem(STORAGE_KEYS.session); } catch { /* ignore */ }
    }
  }, [currentUser]);
  useEffect(() => { writeStorage(STORAGE_KEYS.sellerMeta, sellerMeta); }, [sellerMeta]);
  useEffect(() => { writeStorage(STORAGE_KEYS.cart, cart); }, [cart]);
  useEffect(() => { writeStorage(STORAGE_KEYS.wishlist, wishlist); }, [wishlist]);
  useEffect(() => { writeStorage(STORAGE_KEYS.orders, orders); }, [orders]);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.language, language);
    document.documentElement.lang = language === 'dog' ? 'hi' : language;
  }, [language]);
  useEffect(() => { writeStorage(STORAGE_KEYS.settings, settings); }, [settings]);
  useEffect(() => { writeStorage(STORAGE_KEYS.sellerProfile, sellerProfile); }, [sellerProfile]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (message, options = {}) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const toast = {
        id,
        message,
        variant: options.variant || 'success',
        actionLabel: options.actionLabel || null,
        actionTo: options.actionTo || null,
      };
      setToasts((prev) => [...prev.slice(-3), toast]);
      setTimeout(() => dismissToast(id), options.duration || 3800);
    },
    [dismissToast]
  );

  const t = useMemo(() => TRANSLATIONS[language] || TRANSLATIONS.en, [language]);

  const apiStatus = useMemo(() => {
    const resolved = resolveApiKey(settings.apiKey);
    const isLive = Boolean(resolved.key) && !settings.forceDemoMode;
    return {
      isLive,
      keySource: resolved.source,
      hasKey: Boolean(resolved.key),
      model: settings.model || 'gemini-3.5-flash-lite',
    };
  }, [settings.apiKey, settings.forceDemoMode, settings.model]);

  // Buyer-visible products (excludes hidden listings & suspended sellers)
  const visibleProducts = useMemo(
    () =>
      products.filter((p) => {
        if (p.moderationStatus === 'hidden') return false;
        const meta = sellerMeta[p.sellerSlug];
        if (meta && meta.suspended) return false;
        return true;
      }),
    [products, sellerMeta]
  );

  // Sync sellerProfile automatically when switching into a seller session
  const syncSellerProfileFromUser = useCallback((user) => {
    if (user?.role === 'seller' && user.shopName) {
      setSellerProfile({
        shopName: user.shopName,
        whatsappNumber: user.phone || '919999999999',
        district: user.district || 'Jammu',
      });
    }
  }, []);

  const openLoginModal = useCallback((nextPath = null) => {
    setLoginNextPath(nextPath);
    setIsLoginOpen(true);
  }, []);

  const loginWithEmail = useCallback(
    (email, password) => {
      const res = authenticateUser(users, email, password);
      if (!res.ok) return res;
      setCurrentUser(res.user);
      syncSellerProfileFromUser(res.user);
      setIsLoginOpen(false);
      addToast(`Signed in as ${res.user.name} (${res.user.role})`, { variant: 'success' });
      return res;
    },
    [users, syncSellerProfileFromUser, addToast]
  );

  const loginAsDemoRole = useCallback(
    (role) => {
      const target =
        users.find((u) => u.role === role && u.email.endsWith('@tawikart.in')) ||
        users.find((u) => u.role === role) ||
        SEED_USERS.find((u) => u.role === role);
      if (!target) return null;
      const safe = stripSecret(target);
      setCurrentUser(safe);
      syncSellerProfileFromUser(safe);
      setIsLoginOpen(false);
      addToast(`Switched to ${safe.name} (${safe.role.toUpperCase()})`, { variant: 'info' });
      return safe;
    },
    [users, syncSellerProfileFromUser, addToast]
  );

  const registerAccount = useCallback(
    (payload) => {
      const res = registerDemoUser(users, payload);
      if (!res.ok) return res;
      setUsers((prev) => [...prev, res.rawUser]);
      if (res.rawUser.role === 'seller' && res.rawUser.sellerSlug) {
        setSellerMeta((prev) => ({
          ...prev,
          [res.rawUser.sellerSlug]: {
            verified: false,
            suspended: false,
            joinedAt: new Date().toISOString().slice(0, 10),
          },
        }));
      }
      setCurrentUser(res.user);
      syncSellerProfileFromUser(res.user);
      setIsLoginOpen(false);
      addToast(`Welcome to TawiKart, ${res.user.name}!`, { variant: 'success' });
      return res;
    },
    [users, syncSellerProfileFromUser, addToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    addToast('Signed out cleanly.', { variant: 'info' });
  }, [addToast]);

  const updateCurrentUserProfile = useCallback(
    (patch) => {
      if (!currentUser) return;
      const updated = { ...currentUser, ...patch };
      if (updated.role === 'seller' && patch.shopName) {
        updated.sellerSlug = slugify(patch.shopName);
      }
      setCurrentUser(updated);
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? { ...u, ...patch, ...(updated.sellerSlug ? { sellerSlug: updated.sellerSlug } : {}) } : u))
      );
      if (updated.role === 'seller') {
        setSellerProfile({
          shopName: updated.shopName || sellerProfile.shopName,
          whatsappNumber: updated.phone || sellerProfile.whatsappNumber,
          district: updated.district || sellerProfile.district,
        });
      }
      addToast('Profile updated!', { variant: 'success' });
    },
    [currentUser, sellerProfile, addToast]
  );

  // Cart helpers
  const cartItems = useMemo(() => {
    return cart
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        return product ? { product, qty: entry.qty } : null;
      })
      .filter(Boolean);
  }, [cart, products]);

  const cartCount = useMemo(() => cartItems.reduce((sum, i) => sum + i.qty, 0), [cartItems]);
  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.qty * Number(i.product.priceINR || 0), 0),
    [cartItems]
  );
  const cartSavings = useMemo(
    () =>
      cartItems.reduce((sum, i) => {
        const mrp = Number(i.product.mrpINR || i.product.priceINR || 0);
        const price = Number(i.product.priceINR || 0);
        return sum + Math.max(0, mrp - price) * i.qty;
      }, 0),
    [cartItems]
  );

  const addToCart = useCallback(
    (productId, qty = 1) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          return prev.map((item) =>
            item.productId === productId ? { ...item, qty: Math.min(20, item.qty + qty) } : item
          );
        }
        return [...prev, { productId, qty: Math.min(20, qty) }];
      });
      addToast(`${t.addedToCart}: ${target.title[language] || target.title.en}`, {
        variant: 'success',
      });
    },
    [products, addToast, t, language]
  );

  const updateCartQty = useCallback((productId, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, qty: Math.min(20, qty) } : item))
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => { setCart([]); }, []);

  // Wishlist helpers
  const wishlistProducts = useMemo(
    () => wishlist.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [wishlist, products]
  );
  const isWishlisted = useCallback((productId) => wishlist.includes(productId), [wishlist]);
  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [productId, ...prev]
    );
  }, []);

  // Orders helpers
  const logOrder = useCallback(
    (order) => {
      const newOrder = {
        ...order,
        customerEmail: order.customerEmail || currentUser?.email || 'guest@tawikart.in',
        status: order.status || 'new',
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => [newOrder, ...prev].slice(0, 50));
      return newOrder;
    },
    [currentUser]
  );

  const updateOrderStatus = useCallback(
    (orderId, status) => {
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
      addToast(`Order #${orderId} marked as ${status}.`, { variant: 'info' });
    },
    [addToast]
  );

  // Product CRUD & Moderation
  const addProduct = useCallback(
    (draft, profileOverride = null) => {
      const profile = profileOverride || sellerProfile;
      const sellerName = (profile.shopName || 'Local Artisan').trim();
      const sellerSlug = slugify(sellerName);
      const id = `prod-seller-${Date.now()}`;
      const priceINR = Math.max(20, Math.round(Number(draft.suggestedPriceINR ?? draft.priceINR) || 299));
      const claimsGI = Boolean(draft.isGITagged);
      const isHouse = Boolean(draft.isHouseBrand || profile.isHouseBrand);
      const newProduct = {
        id,
        slug: `${slugify(draft.title_en)}-${Date.now().toString(36)}`,
        sellerId: `seller-${sellerSlug}`,
        sellerSlug,
        sellerName,
        isHouseBrand: isHouse,
        isPopular: Boolean(draft.isPopular),
        whatsappNumber: profile.whatsappNumber || settings.marketplaceWhatsApp || '919999999999',
        district: draft.district || profile.district || 'Jammu',
        category: draft.category || 'Handicrafts',
        priceINR,
        mrpINR: Math.round(priceINR * 1.18),
        unit: draft.unit || '1 Unit',
        rating: 5.0,
        reviewCount: 1,
        stock: Number(draft.stock) || 25,
        isGITagged: claimsGI,
        giReviewStatus: isHouse && claimsGI ? 'approved' : claimsGI ? 'pending' : 'none',
        moderationStatus: 'approved',
        giTagLabel: isHouse && claimsGI ? `GI-Verified • ${draft.district || 'J&K'}` : claimsGI ? `GI Claim • Pending Review` : 'Local Artisan Verified',
        image: draft.image || '/images/basohli-miniature.jpg',
        fallbackImage: draft.fallbackImage || '/images/basohli-miniature.jpg',
        tags: Array.isArray(draft.tags)
          ? draft.tags
          : String(draft.tags || '').split(',').map((s) => s.trim()).filter(Boolean),
        title: {
          en: draft.title_en,
          hi: draft.title_hi || draft.title_en,
          dog: draft.title_dogri || draft.title_hi || draft.title_en,
        },
        description: {
          en: draft.description_en,
          hi: draft.description_hi || draft.description_en,
          dog: draft.description_dogri || draft.description_hi || draft.description_en,
        },
        highlights: {
          en: ['Direct from seller via TawiKart AI Studio', 'Authentic Jammu & Kashmir origin', 'Razorpay, UPI & WhatsApp checkout'],
          hi: ['TawiKart AI स्टूडियो द्वारा सीधे विक्रेता से', 'असली जम्मू-कश्मीर उत्पाद', 'Razorpay, UPI और WhatsApp सुविधा'],
          dog: ['TawiKart AI स्टूडियो शा सिद्धा दुकानदार कोलें', 'असली जम्मू-कश्मीर दा उत्पाद', 'Razorpay, UPI ते WhatsApp सुविधा'],
        },
        originStory: {
          en: `Listed directly by ${sellerName} from ${draft.district || profile.district || 'Jammu & Kashmir'}.`,
          hi: `${draft.district || profile.district || 'जम्मू और कश्मीर'} के ${sellerName} द्वारा सीधे सूचीबद्ध।`,
          dog: `${draft.district || profile.district || 'जम्मू ते कश्मीर'} दे ${sellerName} पासेआ सिद्धा जोड़ेआ गेदा।`,
        },
        socialCaption: draft.socialCaption || '',
        isSellerCreated: true,
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProduct, ...prev]);
      setSellerMeta((prev) =>
        prev[sellerSlug]
          ? prev
          : {
              ...prev,
              [sellerSlug]: {
                verified: false,
                suspended: false,
                joinedAt: new Date().toISOString().slice(0, 10),
              },
            }
      );
      return newProduct;
    },
    [sellerProfile, settings.marketplaceWhatsApp]
  );

  const updateProduct = useCallback(
    (productId, draft, profileOverride = null) => {
      const profile = profileOverride || sellerProfile;
      const sellerName = (profile.shopName || 'Local Artisan').trim();
      const sellerSlug = slugify(sellerName);
      const priceINR = Math.max(20, Math.round(Number(draft.suggestedPriceINR ?? draft.priceINR) || 299));

      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const claimsGI = Boolean(draft.isGITagged);
          return {
            ...p,
            sellerName,
            sellerSlug,
            sellerId: `seller-${sellerSlug}`,
            whatsappNumber: profile.whatsappNumber || p.whatsappNumber,
            district: draft.district || p.district,
            category: draft.category || p.category,
            priceINR,
            mrpINR: Math.round(priceINR * 1.18),
            unit: draft.unit || p.unit,
            isGITagged: claimsGI,
            giReviewStatus: claimsGI ? (p.giReviewStatus === 'approved' ? 'approved' : 'pending') : 'none',
            giTagLabel: claimsGI
              ? p.giReviewStatus === 'approved'
                ? p.giTagLabel
                : 'GI Claim • Pending Review'
              : 'Local Artisan Verified',
            image: draft.image || p.image,
            tags: Array.isArray(draft.tags)
              ? draft.tags
              : String(draft.tags || '').split(',').map((s) => s.trim()).filter(Boolean),
            title: {
              en: draft.title_en,
              hi: draft.title_hi || draft.title_en,
              dog: draft.title_dogri || draft.title_hi || draft.title_en,
            },
            description: {
              en: draft.description_en,
              hi: draft.description_hi || draft.description_en,
              dog: draft.description_dogri || draft.description_hi || draft.description_en,
            },
            socialCaption: draft.socialCaption ?? p.socialCaption,
          };
        })
      );
    },
    [sellerProfile]
  );

  const updateProductStock = useCallback((productId, stock) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, Math.round(Number(stock) || 0)) } : p))
    );
  }, []);

  const moderateProduct = useCallback(
    (productId, patch) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const next = { ...p, ...patch };
          if (patch.giReviewStatus === 'approved') {
            next.isGITagged = true;
            next.giTagLabel = `GI-Verified • ${next.district}`;
          } else if (patch.giReviewStatus === 'rejected') {
            next.isGITagged = false;
            next.giTagLabel = 'Local Artisan Verified';
          }
          return next;
        })
      );
      addToast('Listing moderation updated.', { variant: 'info' });
    },
    [addToast]
  );

  const toggleSellerMeta = useCallback(
    (sellerSlug, patch) => {
      setSellerMeta((prev) => ({
        ...prev,
        [sellerSlug]: {
          verified: false,
          suspended: false,
          joinedAt: new Date().toISOString().slice(0, 10),
          ...(prev[sellerSlug] || {}),
          ...patch,
        },
      }));
      addToast('Seller status updated.', { variant: 'info' });
    },
    [addToast]
  );

  const deleteProduct = useCallback((productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedDistrict('All Districts');
    setSelectedCategory('All');
    setGiOnly(false);
    setSortBy('featured');
  }, []);

  const resetDemoData = useCallback(() => {
    setProducts(normalizeProducts(SEED_PRODUCTS));
    setUsers(SEED_USERS);
    setCurrentUser(null);
    setSellerMeta(SEED_SELLER_META);
    setCart([]);
    setWishlist([]);
    setOrders(SEED_ORDERS);
    setSettings(DEFAULT_SETTINGS);
    setSellerProfile(DEFAULT_SELLER_PROFILE);
    resetFilters();
    Object.values(STORAGE_KEYS).forEach((k) => {
      try { localStorage.removeItem(k); } catch { /* ignore */ }
    });
    addToast(t.resetDoneToast, { variant: 'info' });
  }, [resetFilters, addToast, t]);

  const value = useMemo(
    () => ({
      products,
      visibleProducts,
      users,
      currentUser,
      sellerMeta,
      cart,
      cartItems,
      cartCount,
      cartSubtotal,
      cartSavings,
      wishlist,
      wishlistProducts,
      orders,
      language,
      setLanguage,
      t,
      settings,
      setSettings,
      apiStatus,
      sellerProfile,
      setSellerProfile,
      searchQuery,
      setSearchQuery,
      selectedDistrict,
      setSelectedDistrict,
      selectedCategory,
      setSelectedCategory,
      giOnly,
      setGiOnly,
      sortBy,
      setSortBy,
      resetFilters,
      isCartOpen,
      setIsCartOpen,
      isWishlistOpen,
      setIsWishlistOpen,
      isOrdersOpen,
      setIsOrdersOpen,
      isConciergeOpen,
      setIsConciergeOpen,
      isSettingsOpen,
      setIsSettingsOpen,
      isLoginOpen,
      setIsLoginOpen,
      loginNextPath,
      openLoginModal,
      loginWithEmail,
      loginAsDemoRole,
      registerAccount,
      logout,
      updateCurrentUserProfile,
      toasts,
      addToast,
      dismissToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      isWishlisted,
      toggleWishlist,
      logOrder,
      updateOrderStatus,
      addProduct,
      updateProduct,
      updateProductStock,
      moderateProduct,
      toggleSellerMeta,
      deleteProduct,
      resetDemoData,
    }),
    [
      products,
      visibleProducts,
      users,
      currentUser,
      sellerMeta,
      cart,
      cartItems,
      cartCount,
      cartSubtotal,
      cartSavings,
      wishlist,
      wishlistProducts,
      orders,
      language,
      t,
      settings,
      apiStatus,
      sellerProfile,
      searchQuery,
      selectedDistrict,
      selectedCategory,
      giOnly,
      sortBy,
      resetFilters,
      isCartOpen,
      isWishlistOpen,
      isOrdersOpen,
      isConciergeOpen,
      isSettingsOpen,
      isLoginOpen,
      loginNextPath,
      openLoginModal,
      loginWithEmail,
      loginAsDemoRole,
      registerAccount,
      logout,
      updateCurrentUserProfile,
      toasts,
      addToast,
      dismissToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      isWishlisted,
      toggleWishlist,
      logOrder,
      updateOrderStatus,
      addProduct,
      updateProduct,
      updateProductStock,
      moderateProduct,
      toggleSellerMeta,
      deleteProduct,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
