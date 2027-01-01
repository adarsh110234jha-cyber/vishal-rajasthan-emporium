import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_PROMOS,
  INITIAL_INQUIRIES,
  FREE_SHIPPING_THRESHOLD,
} from '../data/catalog';
import { DEFAULT_SITE_CONFIG, mergeSiteConfig } from '../data/defaultSiteConfig';
import {
  hydrateProductVariants,
  getVariant,
  getEffectivePrice,
  getTotalStock,
  getLowStockVariants,
} from '../utils/variantUtils';

const StoreContext = createContext(null);

const STORAGE_KEY = 'vre_store_state_v5';

const hexToRgb = (hex) => {
  if (!hex || typeof hex !== 'string') return '83, 27, 36';
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return '83, 27, 36';
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
};

const safeLoad = (fallback) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      products: (parsed.products || fallback.products).map(hydrateProductVariants),
      siteConfig: mergeSiteConfig(DEFAULT_SITE_CONFIG, parsed.siteConfig),
    };
  } catch {
    return fallback;
  }
};

export const StoreProvider = ({ children }) => {
  const defaults = {
    products: INITIAL_PRODUCTS.map(hydrateProductVariants),
    orders: INITIAL_ORDERS,
    promos: INITIAL_PROMOS,
    inquiries: INITIAL_INQUIRIES,
    cart: [],
    wishlist: ['vre-w-01', 'vre-m-02'],
    siteConfig: DEFAULT_SITE_CONFIG,
    adminLoggedIn: false,
    userProfile: { name: 'Guest Patron', email: '', phone: '', city: 'Jaipur' },
  };

  const [state, setState] = useState(() => safeLoad(defaults));

  // No-Code Builder draft & preview state
  const [draftConfig, setDraftConfig] = useState(() => state.siteConfig);
  const [previewMode, setPreviewMode] = useState(false);

  // Sync draft when published config is reset/imported
  const hasUnpublishedChanges = useMemo(
    () => JSON.stringify(draftConfig) !== JSON.stringify(state.siteConfig),
    [draftConfig, state.siteConfig]
  );

  // Active config rendered across all 7 storefront pages
  const activeConfig = previewMode ? draftConfig : state.siteConfig;

  // Transient UI state (not persisted)
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);
  const [customizeProduct, setCustomizeProduct] = useState(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState('');
  const [toasts, setToasts] = useState([]);

  // Persist core data
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors (e.g. very large base64 images)
    }
  }, [state]);

  // Inject live CSS variables from activeConfig.branding.palette
  useEffect(() => {
    const pal = activeConfig?.branding?.palette || DEFAULT_SITE_CONFIG.branding.palette;
    const root = document.documentElement;
    root.removeAttribute('data-theme');
    root.style.setProperty('--primary-dark', pal.primaryDark);
    root.style.setProperty('--primary-dark-rgb', hexToRgb(pal.primaryDark));
    root.style.setProperty('--primary-accent', pal.primaryAccent);
    root.style.setProperty('--primary-accent-rgb', hexToRgb(pal.primaryAccent));
    root.style.setProperty('--logo-red', pal.logoRed);
    root.style.setProperty('--secondary-taupe', pal.secondaryTaupe);
    root.style.setProperty('--sand-divider', pal.sandDivider);
    root.style.setProperty('--bg-cream', pal.bgCream);
    root.style.setProperty('--surface-pure', pal.cardBg || '#FFFDF9');
    root.style.setProperty('--ink-primary', pal.inkPrimary || '#2A1216');
    root.style.setProperty('--ink-secondary', pal.inkSecondary || '#5C4347');
  }, [activeConfig?.branding?.palette]);

  // Live document title & favicon updates from activeConfig
  useEffect(() => {
    const fullName = activeConfig?.store?.fullName || 'Vishal Rajasthan Emporium';
    const tagline = activeConfig?.store?.tagline || 'Royal Heritage, Modern Tailoring';
    document.title = `${fullName} — ${tagline}`;
    const favUrl = activeConfig?.branding?.faviconUrl;
    if (favUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = favUrl;
    }
  }, [activeConfig?.store?.fullName, activeConfig?.store?.tagline, activeConfig?.branding?.faviconUrl]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // ── SITE BUILDER ACTIONS ───────────────────────────────────────────────────
  const updateDraftConfig = useCallback((updater) => {
    setDraftConfig((prev) => (typeof updater === 'function' ? updater(prev) : mergeSiteConfig(prev, updater)));
  }, []);

  const publishSiteConfig = useCallback(() => {
    setState((prev) => ({ ...prev, siteConfig: draftConfig }));
    showToast('Changes saved & published live across all 7 pages!');
  }, [draftConfig, showToast]);

  const discardDraftConfig = useCallback(() => {
    setDraftConfig(state.siteConfig);
    setPreviewMode(false);
    showToast('Unpublished draft discarded');
  }, [state.siteConfig, showToast]);

  const saveCustomPalette = useCallback(
    (name) => {
      const cleanName = (name || '').trim() || `Custom Palette ${draftConfig.branding.savedPalettes.length + 1}`;
      const newPreset = {
        id: `custom-${Date.now()}`,
        name: cleanName,
        tag: 'My Custom',
        palette: { ...draftConfig.branding.palette },
      };
      setDraftConfig((prev) => ({
        ...prev,
        branding: {
          ...prev.branding,
          activePresetId: newPreset.id,
          savedPalettes: [...prev.branding.savedPalettes, newPreset],
        },
      }));
      showToast(`Saved "${cleanName}" to presets`);
    },
    [draftConfig, showToast]
  );

  const exportSiteConfigJson = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      siteConfig: state.siteConfig,
      products: state.products,
      promos: state.promos,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vre-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Store backup JSON exported');
  }, [state.siteConfig, state.products, state.promos, showToast]);

  const importSiteConfigJson = useCallback(
    (rawJson) => {
      try {
        const parsed = JSON.parse(rawJson);
        const importedConfig = parsed.siteConfig ? parsed.siteConfig : parsed;
        const merged = mergeSiteConfig(DEFAULT_SITE_CONFIG, importedConfig);
        setState((prev) => ({
          ...prev,
          siteConfig: merged,
          products: Array.isArray(parsed.products) ? parsed.products : prev.products,
          promos: Array.isArray(parsed.promos) ? parsed.promos : prev.promos,
        }));
        setDraftConfig(merged);
        showToast('Backup JSON imported & published!');
        return true;
      } catch {
        showToast('Invalid JSON backup file', 'error');
        return false;
      }
    },
    [showToast]
  );

  const setTheme = useCallback(
    (presetId) => {
      const preset = activeConfig.branding.savedPalettes.find((p) => p.id === presetId);
      if (!preset) return;
      const patch = { activePresetId: preset.id, palette: { ...preset.palette } };
      setDraftConfig((prev) => ({ ...prev, branding: { ...prev.branding, ...patch } }));
      setState((prev) => ({
        ...prev,
        siteConfig: { ...prev.siteConfig, branding: { ...prev.siteConfig.branding, ...patch } },
      }));
      showToast(`Theme switched to ${preset.name}`);
    },
    [activeConfig.branding.savedPalettes, showToast]
  );

  const dismissAnnouncement = useCallback(() => {
    setState((prev) => ({
      ...prev,
      siteConfig: { ...prev.siteConfig, announcement: { ...prev.siteConfig.announcement, visible: false } },
    }));
    setDraftConfig((prev) => ({
      ...prev,
      announcement: { ...prev.announcement, visible: false },
    }));
  }, []);

  const updateAnnouncement = useCallback(
    (text, code, visible = true) => {
      const nextAnn = { text, code, visible };
      setState((prev) => ({ ...prev, siteConfig: { ...prev.siteConfig, announcement: nextAnn } }));
      setDraftConfig((prev) => ({ ...prev, announcement: nextAnn }));
      showToast('Announcement bar updated live');
    },
    [showToast]
  );

  // ── CART, WISHLIST, CHECKOUT & ADMIN CRUD (Variant Stock Enforced) ─────────
  const addToCart = useCallback(
    (product, { size, color, qty = 1, custom = null } = {}) => {
      const liveProd = state.products.find((p) => p.id === product.id) || product;
      const chosenSize = size || liveProd.sizes?.[1] || liveProd.sizes?.[0] || 'M';
      const chosenColor = color || liveProd.colors?.[0] || { name: 'Signature', hex: '#531B24' };
      const variant = getVariant(liveProd, chosenColor.name, chosenSize);
      const maxStock = variant ? Math.max(0, Number(variant.stock || 0)) : getTotalStock(liveProd);

      if (maxStock === 0) {
        showToast(`${liveProd.name} (${chosenColor.name} / ${chosenSize}) is Out of Stock`, 'error');
        return false;
      }

      // Sum qty already in cart for the same exact variant SKU across custom/standard lines
      const existingQtyForVariant = state.cart
        .filter(
          (i) =>
            i.productId === liveProd.id &&
            (variant ? i.variantSku === variant.sku : i.size === chosenSize && i.color?.name === chosenColor.name)
        )
        .reduce((sum, i) => sum + i.qty, 0);

      if (existingQtyForVariant + qty > maxStock) {
        showToast(
          `Only ${maxStock} left in stock for ${chosenColor.name} / ${chosenSize}`,
          'error'
        );
        return false;
      }

      const unitBasePrice = getEffectivePrice(liveProd, variant);
      const customPrice = custom
        ? (custom.monogramEnabled && custom.monogramText ? 350 : 0) + (custom.fit === 'Custom Tailored' ? 450 : 0)
        : 0;
      const customKey = custom ? JSON.stringify(custom) : 'std';
      const lineId = `${liveProd.id}__${chosenSize}__${chosenColor.name}__${customKey}`;

      setState((prev) => {
        const idx = prev.cart.findIndex((i) => i.lineId === lineId);
        const nextCart = [...prev.cart];
        if (idx >= 0) {
          nextCart[idx] = { ...nextCart[idx], qty: nextCart[idx].qty + qty, maxStock };
        } else {
          nextCart.push({
            lineId,
            productId: liveProd.id,
            variantSku: variant?.sku || `${liveProd.sku || liveProd.id}-${chosenSize}`,
            maxStock,
            name: liveProd.name,
            price: unitBasePrice + customPrice,
            basePrice: unitBasePrice,
            customFee: customPrice,
            image: variant?.thumbImage || variant?.image || chosenColor.thumbImage || chosenColor.image || liveProd.images?.[0],
            kidsArt: liveProd.kidsArt || null,
            fabric: custom?.fabric || liveProd.fabric,
            size: chosenSize,
            color: chosenColor,
            qty,
            custom,
          });
        }
        return { ...prev, cart: nextCart };
      });
      showToast(`${liveProd.name} (${chosenColor.name} • ${chosenSize}) added to bag`);
      setCartOpen(true);
      return true;
    },
    [state.products, state.cart, showToast]
  );

  const updateCartQty = useCallback(
    (lineId, delta) => {
      if (delta > 0) {
        const target = state.cart.find((i) => i.lineId === lineId);
        if (target) {
          const liveProd = state.products.find((p) => p.id === target.productId);
          const liveVar = liveProd ? getVariant(liveProd, target.color?.name, target.size) : null;
          const cap = liveVar ? Math.max(0, Number(liveVar.stock || 0)) : Number(target.maxStock ?? 99);
          const otherLinesQty = state.cart
            .filter(
              (i) =>
                i.lineId !== lineId &&
                i.productId === target.productId &&
                (liveVar ? i.variantSku === liveVar.sku : i.size === target.size && i.color?.name === target.color?.name)
            )
            .reduce((sum, i) => sum + i.qty, 0);

          if (otherLinesQty + target.qty + delta > cap) {
            showToast(`Only ${cap} available in stock for ${target.color?.name} / ${target.size}`, 'error');
            return;
          }
        }
      }

      setState((prev) => ({
        ...prev,
        cart: prev.cart
          .map((item) => (item.lineId === lineId ? { ...item, qty: Math.max(0, item.qty + delta) } : item))
          .filter((item) => item.qty > 0),
      }));
    },
    [state.cart, state.products, showToast]
  );

  const removeFromCart = useCallback((lineId) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((i) => i.lineId !== lineId) }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
    setAppliedPromo('');
  }, []);

  const toggleWishlist = useCallback(
    (productId) => {
      setState((prev) => {
        const exists = prev.wishlist.includes(productId);
        const next = exists ? prev.wishlist.filter((id) => id !== productId) : [...prev.wishlist, productId];
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
        return { ...prev, wishlist: next };
      });
    },
    [showToast]
  );

  const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const cartCount = state.cart.reduce((sum, i) => sum + i.qty, 0);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 199;

  const activePromoObj = state.promos.find(
    (p) => p.active && p.code.toUpperCase() === appliedPromo.trim().toUpperCase()
  );

  let discount = 0;
  if (activePromoObj && subtotal >= (activePromoObj.minOrder || 0)) {
    if (activePromoObj.discountPct) discount = Math.round((subtotal * activePromoObj.discountPct) / 100);
    else if (activePromoObj.flatOff) discount = Math.min(subtotal, activePromoObj.flatOff);
  }
  const grandTotal = Math.max(0, subtotal - discount + shippingFee);

  const applyPromoCode = useCallback(
    (code) => {
      const clean = code.trim().toUpperCase();
      const found = state.promos.find((p) => p.active && p.code.toUpperCase() === clean);
      if (!found) {
        showToast('Invalid or inactive promo code', 'error');
        return false;
      }
      if (subtotal < (found.minOrder || 0)) {
        showToast(`Add ₹${found.minOrder - subtotal} more to unlock ${clean}`, 'error');
        return false;
      }
      setAppliedPromo(clean);
      showToast(`Code ${clean} applied!`);
      return true;
    },
    [state.promos, subtotal, showToast]
  );

  const placeOrder = useCallback(
    ({ customer, email, phone, city, address, paymentMethod }) => {
      // Atomic pre-flight stock validation across all lines before deducting anything
      const qtyBySku = new Map();
      for (const item of state.cart) {
        const key = `${item.productId}::${item.variantSku || `${item.color?.name}::${item.size}`}`;
        qtyBySku.set(key, (qtyBySku.get(key) || 0) + item.qty);
      }

      for (const item of state.cart) {
        const liveProd = state.products.find((p) => p.id === item.productId);
        if (!liveProd) continue;
        const liveVar = getVariant(liveProd, item.color?.name, item.size);
        const key = `${item.productId}::${item.variantSku || `${item.color?.name}::${item.size}`}`;
        const needed = qtyBySku.get(key) || item.qty;
        const available = liveVar ? Math.max(0, Number(liveVar.stock || 0)) : getTotalStock(liveProd);

        if (needed > available) {
          showToast(
            available === 0
              ? `${liveProd.name} (${item.color?.name} / ${item.size}) is now Out of Stock!`
              : `Only ${available} left for ${liveProd.name} (${item.color?.name} / ${item.size}). Update cart.`,
            'error'
          );
          return null;
        }
      }

      const orderId = `VRE-${Math.floor(9050 + Math.random() * 900)}`;
      const summaryItems = state.cart
        .map(
          (i) =>
            `${i.name} [${i.color?.name || ''} • ${i.size}×${i.qty}${i.variantSku ? ` • ${i.variantSku}` : ''}]${i.custom ? ' [Custom]' : ''}`
        )
        .join(', ');
      const newOrder = {
        id: orderId,
        customer,
        email: email || 'guest@vishalrajasthan.in',
        phone: phone || '',
        city: `${city}`,
        address,
        date: new Date().toISOString().slice(0, 10),
        items: summaryItems,
        amount: grandTotal,
        payment: paymentMethod,
        customFlag: state.cart.some((i) => Boolean(i.custom)),
        status: state.cart.some((i) => Boolean(i.custom)) ? 'Tailoring' : 'Pending',
      };

      setState((prev) => {
        // Deduct exact purchased qty from each matching Color + Size variant
        const nextProducts = prev.products.map((prod) => {
          const matchingLines = prev.cart.filter((c) => c.productId === prod.id);
          if (matchingLines.length === 0) return prod;

          const nextVariants = (prod.variants || []).map((v) => {
            const deducted = matchingLines
              .filter(
                (c) =>
                  (c.variantSku && c.variantSku === v.sku) ||
                  (String(c.color?.name || '').toLowerCase() === String(v.color).toLowerCase() &&
                    String(c.size).toLowerCase() === String(v.size).toLowerCase())
              )
              .reduce((sum, c) => sum + c.qty, 0);
            if (deducted === 0) return v;
            return { ...v, stock: Math.max(0, Number(v.stock || 0) - deducted) };
          });

          const totalRemaining = nextVariants.reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0);
          return { ...prod, variants: nextVariants, stock: totalRemaining };
        });

        return {
          ...prev,
          products: nextProducts,
          orders: [newOrder, ...prev.orders],
          cart: [],
        };
      });

      setAppliedPromo('');
      showToast(`Order ${orderId} confirmed — live stock updated!`);
      return newOrder;
    },
    [state.cart, state.products, grandTotal, showToast]
  );

  const setAdminLoggedIn = (val) => setState((prev) => ({ ...prev, adminLoggedIn: val }));
  const addProduct = (prod) => {
    const hydrated = hydrateProductVariants({
      ...prod,
      stock: Array.isArray(prod.variants) && prod.variants.length
        ? prod.variants.reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0)
        : prod.stock,
    });
    setState((prev) => ({ ...prev, products: [hydrated, ...prev.products] }));
    showToast(`Added "${hydrated.name}" (${hydrated.variants.length} variants) to catalog`);
  };
  const updateProduct = (id, patch) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== id) return p;
        const merged = { ...p, ...patch };
        if (Array.isArray(patch.variants)) {
          merged.stock = patch.variants.reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0);
        }
        return merged;
      }),
    }));
    showToast('Product & variants updated');
  };
  const updateVariantStock = (productId, sku, newStock) => {
    const qty = Math.max(0, Math.floor(Number(newStock) || 0));
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== productId) return p;
        const nextVariants = (p.variants || []).map((v) =>
          v.sku === sku ? { ...v, stock: qty } : v
        );
        return {
          ...p,
          variants: nextVariants,
          stock: nextVariants.reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0),
        };
      }),
    }));
  };
  const deleteProduct = (id) => {
    setState((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }));
    showToast('Product removed from catalog');
  };
  const updateOrderStatus = (id, status) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    }));
    showToast(`Order ${id} → ${status}`);
  };
  const addPromo = (promo) => {
    setState((prev) => ({ ...prev, promos: [promo, ...prev.promos] }));
    showToast(`Promo ${promo.code} created`);
  };
  const togglePromo = (code) => {
    setState((prev) => ({
      ...prev,
      promos: prev.promos.map((p) => (p.code === code ? { ...p, active: !p.active } : p)),
    }));
  };
  const resolveInquiry = (id) => {
    setState((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((q) => (q.id === id ? { ...q, status: q.status === 'Open' ? 'Resolved' : 'Open' } : q)),
    }));
  };
  const updateUserProfile = (patch) => {
    setState((prev) => ({ ...prev, userProfile: { ...prev.userProfile, ...patch } }));
    showToast('Profile saved');
  };
  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaults);
    setDraftConfig(DEFAULT_SITE_CONFIG);
    setPreviewMode(false);
    showToast('Demo store & siteConfig reset to defaults');
  };

  const lowStockVariants = useMemo(() => getLowStockVariants(state.products), [state.products]);

  return (
    <StoreContext.Provider
      value={{
        ...state,
        lowStockVariants,
        // Backward-friendly shortcuts + full config builder
        siteConfig: activeConfig,
        publishedConfig: state.siteConfig,
        draftConfig,
        previewMode,
        setPreviewMode,
        hasUnpublishedChanges,
        updateDraftConfig,
        publishSiteConfig,
        discardDraftConfig,
        saveCustomPalette,
        exportSiteConfigJson,
        importSiteConfigJson,
        theme: activeConfig.branding.activePresetId,
        announcementText: activeConfig.announcement.text,
        announcementCode: activeConfig.announcement.code,
        announcementVisible: activeConfig.announcement.visible,

        cartOpen, setCartOpen,
        searchOpen, setSearchOpen,
        wishlistOpen, setWishlistOpen,
        accountOpen, setAccountOpen,
        activeProduct, setActiveProduct,
        customizeProduct, setCustomizeProduct,
        sizeGuideOpen, setSizeGuideOpen,
        checkoutOpen, setCheckoutOpen,
        appliedPromo, setAppliedPromo,
        toasts, showToast,
        subtotal, cartCount, shippingFee, discount, grandTotal,
        addToCart, updateCartQty, removeFromCart, clearCart,
        toggleWishlist, applyPromoCode, placeOrder,
        setTheme, dismissAnnouncement, updateAnnouncement, setAdminLoggedIn,
        addProduct, updateProduct, updateVariantStock, deleteProduct,
        updateOrderStatus, addPromo, togglePromo, resolveInquiry,
        updateUserProfile, resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
