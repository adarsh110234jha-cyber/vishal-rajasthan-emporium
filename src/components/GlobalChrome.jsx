import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search, Heart, User, ShoppingBag, Menu, X, ChevronRight,
  MessageCircle, ShieldCheck, Scissors, RefreshCw, Truck, CheckCircle2, Lock, Trash2, MapPin, Phone, Clock, Eye
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import CamelEmblem from './CamelEmblem';
import KidsGarmentArt from './KidsGarmentArt';

export const PreviewModeBanner = () => {
  const { previewMode, setPreviewMode, publishSiteConfig, hasUnpublishedChanges } = useStore();
  if (!previewMode) return null;
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 18,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 400,
        background: 'var(--primary-dark)',
        color: 'var(--ink-on-dark)',
        padding: '8px 10px 8px 18px',
        borderRadius: 999,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        boxShadow: '0 16px 40px rgba(0,0,0,0.3)',
        border: '1.5px solid var(--sand-divider)',
        fontSize: '0.82rem',
        fontWeight: 600,
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <Eye size={15} color="var(--sand-divider)" /> Live Draft Preview
      </span>
      {hasUnpublishedChanges && (
        <button type="button" className="btn btn-sand btn-sm" style={{ minHeight: 32, padding: '0 14px' }} onClick={publishSiteConfig}>
          Publish Live
        </button>
      )}
      <button type="button" className="btn btn-outline-light btn-sm" style={{ minHeight: 32, padding: '0 12px' }} onClick={() => setPreviewMode(false)}>
        Exit Preview
      </button>
    </div>
  );
};

export const AnnouncementBar = () => {
  const { announcementVisible, announcementText, announcementCode, dismissAnnouncement } = useStore();
  if (!announcementVisible) return null;
  return (
    <div className="announcement-bar" role="region" aria-label="Store promotion">
      <span>
        {announcementText}
        {announcementCode && <span className="announcement-code">{announcementCode}</span>}
      </span>
      <button
        type="button"
        className="announcement-close"
        onClick={dismissAnnouncement}
        aria-label="Dismiss announcement"
      >
        <X size={15} />
      </button>
    </div>
  );
};

export const Header = () => {
  const {
    siteConfig, cartCount, wishlist, setCartOpen, setSearchOpen, setWishlistOpen, setAccountOpen,
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = (siteConfig.navigation || []).filter((n) => n.visible !== false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <div className="header-wrap">
        <header className={`header-pill ${scrolled ? 'scrolled' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn-icon mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <Link to="/" className="brand-link" aria-label={`${siteConfig.store.fullName} Home`}>
              <span className="brand-emblem-circle">
                <CamelEmblem variant="red" size={34} />
              </span>
              <span className="brand-wordmark">
                <span className="brand-wordmark-main">{siteConfig.store.name}</span>
                <span className="brand-wordmark-sub">{siteConfig.store.subName}</span>
              </span>
            </Link>
          </div>

          <nav aria-label="Main navigation">
            <ul className="nav-links">
              {navItems.map((item) => {
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <li key={item.id || item.to}>
                    <Link to={item.to} className={`nav-link ${isActive ? 'active' : ''}`}>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="search-pill-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label="Search collection"
              id="header-search-trigger"
            >
              <Search size={16} />
              <span>Search silhouettes…</span>
            </button>

            <button
              type="button"
              className="btn-icon"
              onClick={() => setWishlistOpen(true)}
              aria-label="Open wishlist"
            >
              <Heart size={19} strokeWidth={1.8} />
              {wishlist.length > 0 && <span className="badge-dot">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="btn-icon"
              onClick={() => setAccountOpen(true)}
              aria-label="Open account"
            >
              <User size={19} strokeWidth={1.8} />
            </button>

            <button
              type="button"
              className="btn-icon"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping bag"
              id="header-cart-trigger"
            >
              <ShoppingBag size={19} strokeWidth={1.8} />
              {cartCount > 0 && <span className="badge-dot">{cartCount}</span>}
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-nav-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="brand-link">
                <span className="brand-emblem-circle">
                  <CamelEmblem variant="red" size={30} />
                </span>
                <span className="brand-wordmark">
                  <span className="brand-wordmark-main">{siteConfig.store.name}</span>
                  <span className="brand-wordmark-sub">{siteConfig.store.subName}</span>
                </span>
              </div>
              <button type="button" className="btn-icon" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>

            <div className="mobile-nav-links">
              {navItems.map((item) => {
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.id || item.to}
                    to={item.to}
                    className={`mobile-nav-link ${isActive ? 'active' : ''}`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight size={17} />
                  </Link>
                );
              })}
              <Link to="/admin" className="mobile-nav-link" style={{ border: '1px dashed var(--border-strong)', marginTop: 8 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Lock size={15} /> Admin Studio
                </span>
                <ChevronRight size={17} />
              </Link>
            </div>

            <div style={{ marginTop: 'auto', padding: 16, borderRadius: 20, background: 'var(--sand-divider)' }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                {siteConfig.store.conciergeLabel}
              </p>
              <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                {siteConfig.store.city}, {siteConfig.store.state} • {siteConfig.store.phone}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const SearchModal = () => {
  const { searchOpen, setSearchOpen, products, setActiveProduct } = useStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.gender.toLowerCase().includes(q) ||
        (p.kidGroup && p.kidGroup.toLowerCase().includes(q))
    );
  }, [query, products]);

  if (!searchOpen) return null;

  return (
    <div className="search-dropdown-backdrop" onClick={() => setSearchOpen(false)}>
      <div className="search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-row">
          <Search size={19} color="var(--primary-accent)" />
          <input
            type="text"
            autoFocus
            placeholder="Search kurtas, Bandhgala, sarees, Chanderi, kids…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
          <button type="button" className="btn btn-sm btn-outline" onClick={() => setSearchOpen(false)}>
            Close
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {['Kurta', 'Bandhgala', 'Saree', 'Linen', 'Velvet', 'Lehenga'].map((chip) => (
            <button
              key={chip}
              type="button"
              className="sub-pill"
              style={{ minHeight: 32, padding: '0 14px', fontSize: '0.76rem' }}
              onClick={() => setQuery(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="search-results-list">
          {results.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--ink-muted)' }}>
              No silhouettes found for "{query}". Try searching "Silk" or "Kurta".
            </div>
          ) : (
            results.slice(0, 8).map((p) => (
              <button
                key={p.id}
                type="button"
                className="search-result-item"
                onClick={() => {
                  setActiveProduct(p);
                  setSearchOpen(false);
                }}
              >
                {p.kidsArt ? (
                  <div className="search-thumb" style={{ overflow: 'hidden' }}>
                    <KidsGarmentArt art={p.kidsArt} title={p.name} />
                  </div>
                ) : (
                  <img src={p.images[0]} alt={p.name} className="search-thumb" />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.98rem' }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                    {p.kidGroup ? `Kids ${p.kidGroup}` : p.gender.toUpperCase()} • {p.category} • {p.fabric}
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>{formatINR(p.price)}</div>
              </button>
            ))
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
          <span>{results.length} matching styles</span>
          <button
            type="button"
            style={{ fontWeight: 600, color: 'var(--primary-dark)' }}
            onClick={() => {
              setSearchOpen(false);
              navigate('/menswear');
            }}
          >
            Browse full collections →
          </button>
        </div>
      </div>
    </div>
  );
};

export const WishlistDrawer = () => {
  const { wishlistOpen, setWishlistOpen, wishlist, products, toggleWishlist, addToCart } = useStore();
  if (!wishlistOpen) return null;
  const savedItems = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="drawer-backdrop" onClick={() => setWishlistOpen(false)}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h3 style={{ fontSize: '1.25rem' }}>Saved Wishlist</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{savedItems.length} curated pieces</p>
          </div>
          <button type="button" className="btn-icon" onClick={() => setWishlistOpen(false)} aria-label="Close wishlist">
            <X size={20} />
          </button>
        </div>
        <div className="drawer-body">
          {savedItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--ink-muted)' }}>
              <Heart size={36} style={{ margin: '0 auto 12px', opacity: 0.35 }} />
              <p>Your wishlist is awaiting its first royal silhouette.</p>
            </div>
          ) : (
            savedItems.map((p) => (
              <div key={p.id} className="cart-item">
                {p.kidsArt ? (
                  <div className="cart-item-img" style={{ overflow: 'hidden' }}>
                    <KidsGarmentArt art={p.kidsArt} />
                  </div>
                ) : (
                  <img src={p.images[0]} alt={p.name} className="cart-item-img" />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: 2 }}>{p.fabric}</div>
                  <div style={{ fontWeight: 700, color: 'var(--primary-dark)', marginTop: 4 }}>{formatINR(p.price)}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        addToCart(p);
                        setWishlistOpen(false);
                      }}
                    >
                      Move to Bag
                    </button>
                    <button
                      type="button"
                      className="btn-icon"
                      style={{ width: 36, height: 36 }}
                      onClick={() => toggleWishlist(p.id)}
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const AccountModal = () => {
  const { accountOpen, setAccountOpen, userProfile, updateUserProfile, orders } = useStore();
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [city, setCity] = useState(userProfile.city);
  const navigate = useNavigate();

  if (!accountOpen) return null;

  return (
    <div className="modal-backdrop" onClick={() => setAccountOpen(false)}>
      <div className="modal-sheet modal-sheet-sm" onClick={(e) => e.stopPropagation()} style={{ padding: 28 }}>
        <button type="button" className="modal-close-float" style={{ position: 'absolute', right: 16, top: 16, float: 'none', margin: 0 }} onClick={() => setAccountOpen(false)}>
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <span className="brand-emblem-circle" style={{ width: 52, height: 52 }}>
            <CamelEmblem variant="red" size={38} />
          </span>
          <div>
            <h3 style={{ fontSize: '1.4rem' }}>Patron Account</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Manage profile, custom sizing & orders</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUserProfile({ name, email, city });
            setAccountOpen(false);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div>
            <label className="field-label">Full Name</label>
            <input className="input-pill" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Email Address</label>
            <input className="input-pill" type="email" placeholder="patron@example.in" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="field-label">City</label>
            <input className="input-pill" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
            Save Preferences
          </button>
        </form>

        <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
            Recent orders in demo: <strong>{orders.length}</strong>
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setAccountOpen(false);
              navigate('/admin');
            }}
          >
            <Lock size={13} /> Open Admin & Site Builder
          </button>
        </div>
      </div>
    </div>
  );
};

export const ConciergeButton = () => {
  const { siteConfig } = useStore();
  const waNum = (siteConfig.store.whatsappNumber || '919829000142').replace(/\D/g, '');
  const waMsg = encodeURIComponent(`Hello ${siteConfig.store.fullName}! I would like styling & sizing assistance.`);
  return (
    <a
      href={`https://wa.me/${waNum}?text=${waMsg}`}
      target="_blank"
      rel="noreferrer"
      className="concierge-fab"
      aria-label={`Chat on WhatsApp with ${siteConfig.store.fullName}`}
    >
      <span className="concierge-dot">
        <MessageCircle size={16} />
      </span>
      <span className="concierge-text">{siteConfig.store.conciergeLabel || 'Concierge Support'}</span>
    </a>
  );
};

export const TrustStrip = () => {
  const { siteConfig } = useStore();
  const icons = [Scissors, ShieldCheck, RefreshCw, Truck];
  return (
    <section className="trust-strip" aria-label="Brand assurances">
      <div className="container">
        <div className="trust-grid">
          {(siteConfig.trustStrip || []).map((item, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div key={item.id || item.title} className="trust-item">
                <div className="trust-icon-circle">
                  <Icon size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--primary-dark)' }}>{item.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>{item.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const Footer = () => {
  const { siteConfig } = useStore();
  const s = siteConfig.store;
  const navItems = (siteConfig.navigation || []).filter((n) => n.visible !== false);
  const copyrightText = (siteConfig.footer.copyright || '© {year} Vishal Rajasthan Emporium. All rights reserved.').replace(
    '{year}',
    String(new Date().getFullYear())
  );

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'rgba(243,236,226,0.08)', border: '1px solid rgba(231,216,195,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6 }}>
                <CamelEmblem variant="cream" size={40} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', letterSpacing: '0.06em', color: 'var(--sand-divider)' }}>
                  {s.name.toUpperCase()}
                </div>
                <div style={{ fontSize: '0.68rem', letterSpacing: '0.26em', color: 'var(--ink-on-dark-muted)' }}>
                  {s.subName.toUpperCase()} • {s.city.toUpperCase()}
                </div>
              </div>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-on-dark-muted)', lineHeight: 1.7, maxWidth: 320 }}>
              {s.description}
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              {s.socials?.instagram && (
                <a href={s.socials.instagram} target="_blank" rel="noreferrer" className="gsm-badge" style={{ background: 'rgba(243,236,226,0.1)', color: 'var(--sand-divider)', borderColor: 'rgba(231,216,195,0.22)' }}>
                  Instagram
                </a>
              )}
              {s.socials?.facebook && (
                <a href={s.socials.facebook} target="_blank" rel="noreferrer" className="gsm-badge" style={{ background: 'rgba(243,236,226,0.1)', color: 'var(--sand-divider)', borderColor: 'rgba(231,216,195,0.22)' }}>
                  Facebook
                </a>
              )}
              {s.socials?.youtube && (
                <a href={s.socials.youtube} target="_blank" rel="noreferrer" className="gsm-badge" style={{ background: 'rgba(243,236,226,0.1)', color: 'var(--sand-divider)', borderColor: 'rgba(231,216,195,0.22)' }}>
                  YouTube
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Explore</h4>
            <ul className="footer-links">
              {navItems.slice(0, 4).map((item) => (
                <li key={item.id || item.to}><Link to={item.to}>{item.label}</Link></li>
              ))}
              <li><Link to="/#bespoke-lab">Bespoke Lab</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">The House</h4>
            <ul className="footer-links">
              <li><Link to="/about">About Our Heritage</Link></li>
              <li><Link to="/legal">Terms & Conditions</Link></li>
              <li><Link to="/legal?tab=shipping">Shipping & Exchanges</Link></li>
              <li><Link to="/admin">Admin & Site Builder</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">{s.city} Flagship</h4>
            <div style={{ fontSize: '0.86rem', color: 'var(--ink-on-dark-muted)', lineHeight: 1.75, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <MapPin size={14} style={{ marginTop: 4, flexShrink: 0 }} />
                <span>{s.streetAddress}<br />{s.city}, {s.state} {s.pinCode}, {s.country}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Phone size={14} style={{ flexShrink: 0 }} />
                <span>{s.phone}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <Clock size={14} style={{ marginTop: 4, flexShrink: 0 }} />
                <span>{s.businessHours}</span>
              </div>
              <div>{s.email}</div>
              {s.mapsUrl && (
                <a href={s.mapsUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--sand-divider)', textDecoration: 'underline', marginTop: 2, fontSize: '0.8rem' }}>
                  Open in Google Maps →
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{copyrightText}</span>
          <span>{siteConfig.footer.paymentLine}</span>
        </div>
      </div>
    </footer>
  );
};

export const ToastStack = () => {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-item"
          style={t.type === 'error' ? { background: 'var(--danger-crimson)' } : undefined}
        >
          <CheckCircle2 size={15} color={t.type === 'error' ? '#fff' : 'var(--sand-divider)'} />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
};
