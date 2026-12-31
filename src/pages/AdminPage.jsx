import React, { useState } from 'react';
import {
  LayoutDashboard, Package, ShoppingCart, Tag, Palette, MessageSquare,
  LogOut, Plus, Trash2, CheckCircle2, RotateCcw, Lock, Sparkles,
  MapPin, Layers, Type, BookOpen
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import CamelEmblem from '../components/CamelEmblem';
import {
  BuilderTopBar,
  StoreInfoTab,
  NavCategoriesTab,
  FrontstoreEditorTab,
  AboutBuilderTab,
  BrandingPaletteTab,
} from '../components/SiteBuilderTabs';

export const AdminPage = () => {
  const {
    products, orders, promos, inquiries, siteConfig,
    announcementText, announcementCode, announcementVisible, updateAnnouncement,
    adminLoggedIn, setAdminLoggedIn,
    addProduct, updateProduct, deleteProduct, updateOrderStatus,
    addPromo, togglePromo, resolveInquiry, resetDemoData,
  } = useStore();

  const [tab, setTab] = useState('overview');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');

  // New Product form state
  const [showAddProd, setShowAddProd] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    gender: 'men',
    category: 'Kurtas & Ethnic',
    price: 4990,
    fabric: 'Chanderi Silk',
    gsm: '165 GSM',
    stock: 20,
    fit: 'Regular',
  });

  // New Promo state
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoPct, setNewPromoPct] = useState(10);
  const [newPromoMin, setNewPromoMin] = useState(1999);

  // Announcement draft
  const [annText, setAnnText] = useState(announcementText);
  const [annCode, setAnnCode] = useState(announcementCode);

  if (!adminLoggedIn) {
    return (
      <div className="container page-enter" style={{ padding: '72px 20px 110px', display: 'flex', justifyContent: 'center' }}>
        <div className="admin-card" style={{ width: 'min(460px, 100%)', borderRadius: 'var(--radius-xl)', padding: 36, textAlign: 'center' }}>
          <div className="brand-emblem-circle" style={{ width: 68, height: 68, margin: '0 auto 16px' }}>
            <CamelEmblem variant="red" size={50} />
          </div>
          <span className="eyebrow" style={{ justifyContent: 'center' }}>Private Access</span>
          <h1 style={{ fontSize: '1.9rem', margin: '10px 0 8px' }}>{siteConfig.store.name} Studio</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginBottom: 24 }}>
            Authorized store administrators only. Sign in to manage inventory, orders, and site content.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                email.trim().toLowerCase() === 'admin@vishalrajasthan.in' &&
                password === 'royal2026'
              ) {
                setLoginError('');
                setAdminLoggedIn(true);
              } else {
                setLoginError('Invalid email or password.');
              }
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'left' }}
          >
            <div>
              <label className="field-label">Admin Email</label>
              <input
                className="input-pill"
                type="email"
                required
                autoComplete="username"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (loginError) setLoginError('');
                }}
              />
            </div>
            <div>
              <label className="field-label">Password</label>
              <input
                className="input-pill"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (loginError) setLoginError('');
                }}
              />
            </div>
            {loginError && (
              <p role="alert" style={{ fontSize: '0.82rem', color: 'var(--danger-crimson)', fontWeight: 600 }}>
                {loginError}
              </p>
            )}
            <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
              <Lock size={16} /> Sign In to Studio
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const customOrders = orders.filter((o) => o.customFlag).length;
  const lowStock = products.filter((p) => p.stock <= 12).length;
  const visibleOrders =
    orderFilter === 'Custom'
      ? orders.filter((o) => o.customFlag)
      : orderFilter === 'All'
      ? orders
      : orders.filter((o) => o.status === orderFilter);

  const chartData = [
    { month: 'Jul', val: 142000 },
    { month: 'Aug', val: 198000 },
    { month: 'Sep', val: 234000 },
    { month: 'Oct', val: 386000 },
    { month: 'Nov', val: 421000 },
    { month: 'Dec', val: Math.max(465000, totalRevenue * 10) },
  ];
  const maxVal = Math.max(...chartData.map((d) => d.val));

  const opsTabs = [
    { id: 'overview', label: 'Overview & KPIs', icon: LayoutDashboard },
    { id: 'products', label: `Catalog (${products.length})`, icon: Package },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: 'promos', label: 'Promos & Bar', icon: Tag },
    { id: 'inquiries', label: `Concierge (${inquiries.filter((i) => i.status === 'Open').length})`, icon: MessageSquare },
  ];

  const builderTabs = [
    { id: 'store-info', label: 'Location & Contact', icon: MapPin },
    { id: 'menus', label: 'Menus & Categories', icon: Layers },
    { id: 'frontstore', label: 'Frontstore & Sections', icon: Type },
    { id: 'about-builder', label: 'About Page Builder', icon: BookOpen },
    { id: 'theme', label: 'Palette & Branding', icon: Palette },
  ];

  const isBuilderTab = builderTabs.some((t) => t.id === tab);

  const statusBadgeClass = (s) => {
    if (s === 'Delivered') return 'status-delivered';
    if (s === 'Tailoring') return 'status-tailoring';
    if (s === 'Shipped') return 'status-shipped';
    return 'status-pending';
  };

  return (
    <div className="container page-enter">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px 14px', borderBottom: '1px solid rgba(231,216,195,0.16)', marginBottom: 6 }}>
            <CamelEmblem variant="cream" size={38} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', color: 'var(--sand-divider)' }}>Admin Studio</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--ink-on-dark-muted)' }}>No-Code Site Builder</div>
            </div>
          </div>

          <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--sand-divider)', opacity: 0.7, padding: '8px 14px 4px' }}>
            Store Operations
          </div>
          {opsTabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={`admin-nav-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              <Icon size={16} /> {label}
            </button>
          ))}

          <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--sand-divider)', opacity: 0.7, padding: '14px 14px 4px', marginTop: 4, borderTop: '1px solid rgba(231,216,195,0.14)' }}>
            No-Code Site Builder
          </div>
          {builderTabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={`admin-nav-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              <Icon size={16} /> {label}
            </button>
          ))}

          <div style={{ marginTop: 18, paddingTop: 12, borderTop: '1px solid rgba(231,216,195,0.16)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button type="button" className="admin-nav-btn" onClick={resetDemoData}>
              <RotateCcw size={15} /> Reset Demo Data
            </button>
            <button type="button" className="admin-nav-btn" onClick={() => setAdminLoggedIn(false)}>
              <LogOut size={15} /> Lock Panel
            </button>
          </div>
        </aside>

        <section aria-label="Admin workspace" style={{ minWidth: 0, paddingBottom: 80 }}>
          {/* Pinned Save & Publish + Live Preview + JSON Export/Import Bar */}
          <BuilderTopBar />

          {/* NO-CODE SITE BUILDER TABS */}
          {tab === 'store-info' && <StoreInfoTab />}
          {tab === 'menus' && <NavCategoriesTab />}
          {tab === 'frontstore' && <FrontstoreEditorTab />}
          {tab === 'about-builder' && <AboutBuilderTab />}
          {tab === 'theme' && <BrandingPaletteTab />}

          {/* OPERATIONS TABS */}
          {tab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div>
                <span className="eyebrow">Executive Summary</span>
                <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', marginTop: 6 }}>Storefront Overview</h1>
              </div>

              <div className="admin-kpi-grid">
                {[
                  { label: 'Order Value (Active)', value: formatINR(totalRevenue), note: '+18.4% vs last week' },
                  { label: 'Total Orders', value: orders.length, note: `${orders.filter((o) => o.status === 'Pending').length} awaiting dispatch` },
                  { label: 'Bespoke Lab Queue', value: customOrders, note: 'Custom fit / monograms' },
                  { label: 'Low Stock Alerts', value: lowStock, note: '≤ 12 units remaining' },
                ].map((kpi) => (
                  <div key={kpi.label} className="admin-card">
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-muted)' }}>{kpi.label}</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 700, color: 'var(--primary-dark)', margin: '6px 0 4px' }}>{kpi.value}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--success-sage)', fontWeight: 600 }}>{kpi.note}</div>
                  </div>
                ))}
              </div>

              <div className="admin-card">
                <h3 style={{ fontSize: '1.2rem', marginBottom: 18 }}>Monthly Store Revenue Trend (INR)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14, alignItems: 'end', height: 210, paddingTop: 20 }}>
                  {chartData.map((d) => {
                    const pct = Math.round((d.val / maxVal) * 100);
                    return (
                      <div key={d.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                          ₹{Math.round(d.val / 1000)}k
                        </span>
                        <div
                          style={{
                            width: '100%',
                            maxWidth: 56,
                            height: `${Math.max(12, pct)}%`,
                            borderRadius: '14px 14px 6px 6px',
                            background: d.month === 'Dec' ? 'var(--primary-dark)' : 'var(--secondary-taupe)',
                            transition: 'height 0.5s ease',
                          }}
                        />
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>{d.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {!isBuilderTab && (
                <div className="admin-card" style={{ background: 'var(--sand-divider)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                      Want to edit text, addresses, categories, or colors?
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                      Open any tab under <strong>No-Code Site Builder</strong> on the left to customize all 7 pages live.
                    </p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab('frontstore')}>
                    Open Site Builder
                  </button>
                </div>
              )}

              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h3 style={{ fontSize: '1.15rem' }}>Latest Orders</h3>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('orders')}>Manage All</button>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Order</th><th>Customer</th><th>City</th><th>Amount</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 4).map((o) => (
                        <tr key={o.id}>
                          <td><strong>{o.id}</strong></td>
                          <td>{o.customer}</td>
                          <td>{o.city}</td>
                          <td>{formatINR(o.amount)}</td>
                          <td><span className={`status-pill ${statusBadgeClass(o.status)}`}>{o.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span className="eyebrow">Inventory Manager</span>
                  <h2 style={{ fontSize: '1.9rem', marginTop: 4 }}>Catalog ({products.length} items)</h2>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setShowAddProd((v) => !v)}>
                  <Plus size={16} /> {showAddProd ? 'Cancel' : 'Add New Garment'}
                </button>
              </div>

              {showAddProd && (
                <form
                  className="admin-card"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newProd.name.trim()) return;
                    addProduct({
                      id: `vre-custom-${Date.now()}`,
                      sku: `VRE-${Math.floor(700 + Math.random() * 299)}`,
                      ...newProd,
                      price: Number(newProd.price),
                      stock: Number(newProd.stock),
                      comparePrice: Math.round(Number(newProd.price) * 1.2),
                      rating: 4.9,
                      reviews: 1,
                      badge: 'New Drop',
                      featured: true,
                      newest: true,
                      bestseller: false,
                      description: 'Newly added garment from the Admin Studio.',
                      care: 'Dry clean recommended.',
                      images: [newProd.gender === 'women' ? './images/women-anarkali-wine.jpg' : './images/men-kurta-wine.jpg'],
                      colors: [{ name: 'Deep Bordeaux', hex: '#531B24' }],
                      sizes: newProd.gender === 'kids' ? ['4–5Y', '6–7Y', '8–9Y'] : ['S', 'M', 'L', 'XL'],
                    });
                    setNewProd({ name: '', gender: 'men', category: 'Kurtas & Ethnic', price: 4990, fabric: 'Chanderi Silk', gsm: '165 GSM', stock: 20, fit: 'Regular' });
                    setShowAddProd(false);
                  }}
                >
                  <h3 style={{ marginBottom: 14 }}>Create Catalog Item (Synced Live)</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                    <div>
                      <label className="field-label">Garment Name *</label>
                      <input required className="input-pill" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} placeholder="Amber Zari Kurta" />
                    </div>
                    <div>
                      <label className="field-label">Collection</label>
                      <select className="input-pill" value={newProd.gender} onChange={(e) => setNewProd({ ...newProd, gender: e.target.value })}>
                        <option value="men">Menswear</option>
                        <option value="women">Womenswear</option>
                        <option value="kids">Kids</option>
                      </select>
                    </div>
                    <div>
                      <label className="field-label">Category</label>
                      <input className="input-pill" value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label">Price (₹)</label>
                      <input type="number" className="input-pill" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label">Fabric</label>
                      <input className="input-pill" value={newProd.fabric} onChange={(e) => setNewProd({ ...newProd, fabric: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label">Stock Qty</label>
                      <input type="number" className="input-pill" value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ marginTop: 14 }}>Publish to Storefront</button>
                </form>
              )}

              <div className="admin-card admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Item</th><th>Collection</th><th>Fabric</th><th>Price (₹)</th><th>Stock</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.name}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{p.sku}</div>
                        </td>
                        <td style={{ textTransform: 'capitalize' }}>{p.kidGroup ? `Kids (${p.kidGroup})` : p.gender}</td>
                        <td>{p.fabric}</td>
                        <td>
                          <input
                            type="number"
                            value={p.price}
                            onChange={(e) => updateProduct(p.id, { price: Number(e.target.value) })}
                            className="input-pill"
                            style={{ width: 96, minHeight: 34, padding: '0 10px', fontSize: '0.82rem' }}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            value={p.stock}
                            onChange={(e) => updateProduct(p.id, { stock: Number(e.target.value) })}
                            className="input-pill"
                            style={{ width: 70, minHeight: 34, padding: '0 10px', fontSize: '0.82rem', color: p.stock <= 12 ? 'var(--logo-red)' : 'inherit', fontWeight: p.stock <= 12 ? 700 : 400 }}
                          />
                        </td>
                        <td>
                          <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => deleteProduct(p.id)} aria-label="Delete product">
                            <Trash2 size={15} color="var(--danger-crimson)" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span className="eyebrow">Fulfillment</span>
                  <h2 style={{ fontSize: '1.9rem', marginTop: 4 }}>Orders & Bespoke Queue</h2>
                </div>
                <div className="sub-pill-strip" style={{ padding: 0 }}>
                  {['All', 'Custom', 'Pending', 'Tailoring', 'Shipped', 'Delivered'].map((st) => (
                    <button key={st} type="button" className={`sub-pill ${orderFilter === st ? 'active' : ''}`} style={{ minHeight: 36, padding: '0 14px', fontSize: '0.8rem' }} onClick={() => setOrderFilter(st)}>
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="admin-card admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>ID</th><th>Patron</th><th>Items</th><th>Pay</th><th>Total</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {visibleOrders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.id}</strong><div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{o.date}</div></td>
                        <td><strong>{o.customer}</strong><div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{o.city}</div></td>
                        <td style={{ maxWidth: 260 }}>
                          {o.customFlag && <span className="heritage-badge" style={{ marginBottom: 4 }}><Sparkles size={10} /> Bespoke</span>}
                          <div style={{ fontSize: '0.82rem' }}>{o.items}</div>
                        </td>
                        <td>{o.payment}</td>
                        <td><strong>{formatINR(o.amount)}</strong></td>
                        <td>
                          <select
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className="select-pill"
                            style={{ minHeight: 34, fontSize: '0.78rem', padding: '0 24px 0 12px' }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Tailoring">Tailoring</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'promos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="admin-card">
                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Global Top Announcement Bar</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label className="field-label">Announcement Message</label>
                    <input className="input-pill" value={annText} onChange={(e) => setAnnText(e.target.value)} />
                  </div>
                  <div>
                    <label className="field-label">Promo Pill</label>
                    <input className="input-pill" value={annCode} onChange={(e) => setAnnCode(e.target.value.toUpperCase())} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => updateAnnouncement(annText, annCode, true)}>
                    Update & Show Live
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => updateAnnouncement(annText, annCode, !announcementVisible)}>
                    {announcementVisible ? 'Hide Bar' : 'Show Bar'}
                  </button>
                </div>
              </div>

              <div className="admin-card">
                <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Promo Codes</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPromoCode.trim()) return;
                    addPromo({
                      code: newPromoCode.trim().toUpperCase(),
                      discountPct: Number(newPromoPct),
                      minOrder: Number(newPromoMin),
                      active: true,
                      uses: 0,
                      description: `${newPromoPct}% off orders above ₹${newPromoMin}`,
                    });
                    setNewPromoCode('');
                  }}
                  style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}
                >
                  <input className="input-pill" style={{ width: 170 }} placeholder="CODE20" value={newPromoCode} onChange={(e) => setNewPromoCode(e.target.value)} />
                  <input className="input-pill" style={{ width: 100 }} type="number" min="5" max="60" value={newPromoPct} onChange={(e) => setNewPromoPct(e.target.value)} title="Discount %" />
                  <input className="input-pill" style={{ width: 130 }} type="number" value={newPromoMin} onChange={(e) => setNewPromoMin(e.target.value)} placeholder="Min ₹" />
                  <button type="submit" className="btn btn-primary btn-sm">+ Create Code</button>
                </form>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Code</th><th>Offer</th><th>Uses</th><th>Status</th></tr></thead>
                    <tbody>
                      {promos.map((pr) => (
                        <tr key={pr.code}>
                          <td><strong>{pr.code}</strong></td>
                          <td>{pr.discountPct ? `${pr.discountPct}% off` : `₹${pr.flatOff} flat`} {pr.minOrder > 0 ? `(min ${formatINR(pr.minOrder)})` : ''}</td>
                          <td>{pr.uses}</td>
                          <td>
                            <button type="button" className={`status-pill ${pr.active ? 'status-delivered' : 'status-pending'}`} onClick={() => togglePromo(pr.code)}>
                              {pr.active ? 'Active' : 'Paused'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'inquiries' && (
            <div className="admin-card">
              <h2 style={{ fontSize: '1.75rem', marginBottom: 16 }}>Concierge & Alteration Inquiries</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {inquiries.map((q) => (
                  <div key={q.id} style={{ padding: 16, borderRadius: 18, background: 'var(--bg-cream)', border: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                        <strong>{q.name}</strong>
                        <span className="gsm-badge">{q.channel}</span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>{q.time}</span>
                      </div>
                      <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{q.message}</p>
                    </div>
                    <button type="button" className={`btn btn-sm ${q.status === 'Resolved' ? 'btn-outline' : 'btn-primary'}`} onClick={() => resolveInquiry(q.id)}>
                      <CheckCircle2 size={14} /> {q.status === 'Resolved' ? 'Reopen' : 'Mark Resolved'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminPage;
