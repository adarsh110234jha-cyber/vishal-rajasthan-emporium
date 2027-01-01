import React, { useState } from 'react';
import {
  X, Star, Ruler, Scissors, ChevronDown, ChevronUp, Heart, CheckCircle2, Sparkles
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, SAMPLE_REVIEWS } from '../data/catalog';
import { getVariant, getColorStock, getStockStatus, getEffectivePrice } from '../utils/variantUtils';
import KidsGarmentArt from './KidsGarmentArt';

// Reusable Bespoke Customization Controls (used inline on Home & inside Modal)
export const CustomizationControls = ({ value, onChange }) => {
  const fits = ['Relaxed', 'Standard', 'Custom Tailored'];
  const adjustments = ['-2cm', 'Standard', '+2cm'];
  const fabrics = ['Chanderi Silk', 'Mulberry Raw Silk', 'Pure European Linen', 'Organic Cotton'];

  return (
    <div>
      <div className="option-group">
        <div className="option-label">
          <span>Fit Silhouette</span>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
            {value.fit === 'Custom Tailored' ? '+₹450 atelier fee' : 'Included'}
          </span>
        </div>
        <div className="option-pills">
          {fits.map((f) => (
            <button
              key={f}
              type="button"
              className={`option-pill ${value.fit === f ? 'active' : ''}`}
              onClick={() => onChange({ ...value, fit: f })}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="option-group">
        <div className="option-label">
          <span>Personal Monogram (Cuff / Placket)</span>
          <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
            {value.monogramEnabled ? '+₹350 zari thread' : 'Optional'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`option-pill ${value.monogramEnabled ? 'active' : ''}`}
            onClick={() => onChange({ ...value, monogramEnabled: !value.monogramEnabled })}
          >
            {value.monogramEnabled ? 'Monogram ON' : 'Add Monogram'}
          </button>
          {value.monogramEnabled && (
            <input
              type="text"
              maxLength={4}
              placeholder="e.g. VRE"
              className="input-pill"
              style={{ width: 140, textTransform: 'uppercase', letterSpacing: '0.2em', textAlign: 'center', fontWeight: 700 }}
              value={value.monogramText}
              onChange={(e) => onChange({ ...value, monogramText: e.target.value.toUpperCase() })}
            />
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
        <div className="option-group">
          <div className="option-label"><span>Sleeve Length</span></div>
          <div className="option-pills">
            {adjustments.map((a) => (
              <button
                key={a}
                type="button"
                className={`option-pill ${value.sleeve === a ? 'active' : ''}`}
                style={{ padding: '0 13px', minHeight: 38, fontSize: '0.8rem' }}
                onClick={() => onChange({ ...value, sleeve: a })}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="option-group">
          <div className="option-label"><span>Hem Length</span></div>
          <div className="option-pills">
            {adjustments.map((a) => (
              <button
                key={a}
                type="button"
                className={`option-pill ${value.hem === a ? 'active' : ''}`}
                style={{ padding: '0 13px', minHeight: 38, fontSize: '0.8rem' }}
                onClick={() => onChange({ ...value, hem: a })}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="option-group" style={{ marginBottom: 0 }}>
        <div className="option-label"><span>Fabric Selection</span></div>
        <div className="option-pills">
          {fabrics.map((fab) => (
            <button
              key={fab}
              type="button"
              className={`option-pill ${value.fabric === fab ? 'active' : ''}`}
              style={{ fontSize: '0.8rem', padding: '0 14px', minHeight: 38 }}
              onClick={() => onChange({ ...value, fabric: fab })}
            >
              {fab}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CustomizationModal = () => {
  const { customizeProduct, setCustomizeProduct, addToCart } = useStore();
  const [size, setSize] = useState('M');
  const [config, setConfig] = useState({
    fit: 'Custom Tailored',
    monogramEnabled: true,
    monogramText: 'VR',
    sleeve: 'Standard',
    hem: 'Standard',
    fabric: 'Chanderi Silk',
  });

  if (!customizeProduct) return null;

  const extra =
    (config.fit === 'Custom Tailored' ? 450 : 0) +
    (config.monogramEnabled && config.monogramText ? 350 : 0);

  return (
    <div className="modal-backdrop" onClick={() => setCustomizeProduct(null)}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ padding: 'clamp(20px,3vw,36px)' }}>
        <button type="button" className="modal-close-float" onClick={() => setCustomizeProduct(null)} aria-label="Close Bespoke Lab">
          <X size={18} />
        </button>

        <div className="bespoke-card" style={{ boxShadow: 'none', border: 'none', padding: 0 }}>
          <div className="bespoke-preview">
            {customizeProduct.kidsArt ? (
              <KidsGarmentArt art={customizeProduct.kidsArt} title={customizeProduct.name} />
            ) : (
              <img src={customizeProduct.images[0]} alt={customizeProduct.name} />
            )}
            {config.monogramEnabled && config.monogramText && (
              <div className="monogram-live-badge">{config.monogramText}</div>
            )}
          </div>

          <div>
            <span className="eyebrow">Bespoke Lab • Quick Customize</span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2.2rem)', margin: '8px 0 6px' }}>{customizeProduct.name}</h2>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', marginBottom: 18 }}>
              Tailored by our master karigars in Jaipur • Base price {formatINR(customizeProduct.price)}
            </p>

            <div className="option-group">
              <div className="option-label"><span>Base Size</span></div>
              <div className="option-pills">
                {customizeProduct.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`option-pill ${size === s ? 'active' : ''}`}
                    style={{ minHeight: 38, padding: '0 14px' }}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <CustomizationControls value={config} onChange={setConfig} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-subtle)', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>Tailored Total</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                  {formatINR(customizeProduct.price + extra)}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  addToCart(customizeProduct, {
                    size: customizeProduct.sizes.includes(size) ? size : customizeProduct.sizes[0],
                    custom: config,
                  });
                  setCustomizeProduct(null);
                }}
              >
                <Scissors size={16} /> Add Customized Piece
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProductDetailModal = () => {
  const {
    products, activeProduct, setActiveProduct, addToCart, toggleWishlist, wishlist, setSizeGuideOpen,
  } = useStore();

  const [imgIdx, setImgIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [zoomOrigin, setZoomOrigin] = useState('center center');
  const [zoomed, setZoomed] = useState(false);
  const [openAcc, setOpenAcc] = useState('fabric');
  const [customOn, setCustomOn] = useState(false);
  const [customCfg, setCustomCfg] = useState({
    fit: 'Custom Tailored',
    monogramEnabled: false,
    monogramText: '',
    sleeve: 'Standard',
    hem: 'Standard',
    fabric: 'Chanderi Silk',
  });

  if (!activeProduct) return null;

  // Always read the live product from store so stock deductions reflect instantly
  const liveProduct = products.find((p) => p.id === activeProduct.id) || activeProduct;
  const safeColorIdx = colorIdx < (liveProduct.colors?.length || 1) ? colorIdx : 0;
  const chosenColor = liveProduct.colors?.[safeColorIdx] || liveProduct.colors?.[0];
  const chosenSize = size && liveProduct.sizes.includes(size) ? size : liveProduct.sizes[1] || liveProduct.sizes[0];
  const activeVariant = getVariant(liveProduct, chosenColor?.name, chosenSize);
  const variantStock = activeVariant ? Math.max(0, Number(activeVariant.stock || 0)) : 20;
  const stockInfo = getStockStatus(variantStock);
  const isOutOfStock = variantStock === 0;
  const safeQty = isOutOfStock ? 1 : Math.min(qty, variantStock);
  const unitPrice = getEffectivePrice(liveProduct, activeVariant);

  const isSaved = wishlist.includes(liveProduct.id);
  const gallery = liveProduct.images?.length ? liveProduct.images : ['./images/hero-editorial.jpg'];
  const activeSrc =
    (activeVariant?.image && imgIdx === 0 ? activeVariant.image : null) ||
    (chosenColor?.image && imgIdx === 0 ? chosenColor.image : null) ||
    gallery[imgIdx] ||
    gallery[0];

  const extra = customOn
    ? (customCfg.fit === 'Custom Tailored' ? 450 : 0) + (customCfg.monogramEnabled && customCfg.monogramText ? 350 : 0)
    : 0;

  return (
    <div className="modal-backdrop" onClick={() => setActiveProduct(null)}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ paddingBottom: 40 }}>
        <button type="button" className="modal-close-float" onClick={() => setActiveProduct(null)} aria-label="Close product details">
          <X size={18} />
        </button>

        <div className="pdp-grid">
          {/* Gallery with hover zoom */}
          <div>
            <div
              className="pdp-main-img-wrap"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - r.left) / r.width) * 100;
                const y = ((e.clientY - r.top) / r.height) * 100;
                setZoomOrigin(`${x}% ${y}%`);
              }}
              onMouseEnter={() => setZoomed(true)}
              onMouseLeave={() => setZoomed(false)}
            >
              {liveProduct.kidsArt ? (
                <KidsGarmentArt
                  art={{ ...liveProduct.kidsArt, primary: chosenColor?.hex || liveProduct.kidsArt.primary }}
                  title={liveProduct.name}
                  isHover={imgIdx === 1}
                />
              ) : (
                <img
                  src={activeSrc}
                  alt={liveProduct.name}
                  loading="eager"
                  style={{
                    transformOrigin: zoomOrigin,
                    transform: zoomed ? 'scale(1.65)' : 'scale(1)',
                  }}
                />
              )}
              {liveProduct.badge && (
                <span className="gsm-badge" style={{ position: 'absolute', top: 14, left: 14 }}>
                  {liveProduct.badge}
                </span>
              )}
            </div>

            <div className="pdp-thumbs">
              {(liveProduct.kidsArt ? [0, 1] : gallery).map((item, i) => (
                <button
                  key={i}
                  type="button"
                  className={`pdp-thumb ${imgIdx === i ? 'active' : ''}`}
                  onClick={() => setImgIdx(i)}
                  aria-label={`View angle ${i + 1}`}
                >
                  {liveProduct.kidsArt ? (
                    <KidsGarmentArt art={liveProduct.kidsArt} isHover={i === 1} />
                  ) : (
                    <img src={liveProduct.thumbnails?.[i] || item} alt="" loading="lazy" decoding="async" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <span className="eyebrow">{liveProduct.category}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.84rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                <Star size={14} fill="var(--gold-antique)" color="var(--gold-antique)" />
                {liveProduct.rating} ({liveProduct.reviews} reviews)
              </span>
            </div>

            <h2 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.3rem)', margin: '10px 0 8px' }}>{liveProduct.name}</h2>

            {/* Dynamic Variant SKU + Live Stock Status */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <span
                className={`status-pill ${
                  stockInfo.level === 'out'
                    ? 'status-pending'
                    : stockInfo.level === 'low'
                    ? 'status-tailoring'
                    : 'status-delivered'
                }`}
              >
                {stockInfo.label}
              </span>
              {activeVariant?.sku && (
                <code style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', background: 'var(--bg-cream)', padding: '3px 8px', borderRadius: 8 }}>
                  SKU: {activeVariant.sku}
                </code>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16 }}>
              <span style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                {formatINR(unitPrice + extra)}
              </span>
              {liveProduct.comparePrice && liveProduct.comparePrice > unitPrice && (
                <span style={{ fontSize: '1rem', color: 'var(--ink-muted)', textDecoration: 'line-through' }}>
                  {formatINR(liveProduct.comparePrice)}
                </span>
              )}
              <span style={{ fontSize: '0.78rem', color: 'var(--success-sage)', fontWeight: 600 }}>Inclusive of all taxes</span>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)', lineHeight: 1.68, marginBottom: 20 }}>
              {liveProduct.description}
            </p>

            {/* Color Swatches */}
            <div className="option-group">
              <div className="option-label"><span>Color: {chosenColor?.name}</span></div>
              <div className="swatch-row">
                {liveProduct.colors?.map((c, idx) => {
                  const cOut = getColorStock(liveProduct, c.name) === 0;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      className={`swatch-dot ${idx === safeColorIdx ? 'active' : ''}`}
                      style={{ backgroundColor: c.hex, width: 28, height: 28, opacity: cOut ? 0.35 : 1 }}
                      onClick={() => {
                        setColorIdx(idx);
                        setQty(1);
                        if (c.image) {
                          const found = gallery.indexOf(c.image);
                          setImgIdx(found >= 0 ? found : 0);
                        }
                      }}
                      title={cOut ? `${c.name} (Out of Stock)` : c.name}
                    />
                  );
                })}
              </div>
            </div>

            {/* Sizes + Size Guide Trigger (Visually disable OOS sizes) */}
            <div className="option-group">
              <div className="option-label">
                <span>Select Size</span>
                <button
                  type="button"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, textDecoration: 'underline', color: 'var(--primary-accent)' }}
                  onClick={() => setSizeGuideOpen(true)}
                >
                  <Ruler size={13} /> Size Guide (cm / in)
                </button>
              </div>
              <div className="option-pills">
                {liveProduct.sizes.map((s) => {
                  const v = getVariant(liveProduct, chosenColor?.name, s);
                  const oos = v ? Number(v.stock) === 0 : false;
                  return (
                    <button
                      key={s}
                      type="button"
                      className={`option-pill ${chosenSize === s ? 'active' : ''}`}
                      style={
                        oos
                          ? { opacity: 0.42, textDecoration: 'line-through', borderStyle: 'dashed' }
                          : undefined
                      }
                      title={oos ? `${chosenColor?.name} / ${s} — Out of Stock` : `${s} (${v ? v.stock : ''} left)`}
                      onClick={() => {
                        setSize(s);
                        setQty(1);
                      }}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper capped to Variant Stock */}
            {!isOutOfStock && (
              <div className="option-group" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--primary-dark)' }}>
                  Qty:
                </span>
                <div className="qty-control" style={{ height: 38 }}>
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                  <span style={{ minWidth: 32 }}>{safeQty}</span>
                  <button
                    type="button"
                    disabled={safeQty >= variantStock}
                    style={safeQty >= variantStock ? { opacity: 0.35, cursor: 'not-allowed' } : undefined}
                    onClick={() => setQty((q) => Math.min(variantStock, q + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                {stockInfo.level === 'low' && (
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--warning-amber)' }}>
                    Max {variantStock} available
                  </span>
                )}
              </div>
            )}

            {/* Customize This Garment toggle */}
            <div style={{ margin: '18px 0', padding: 16, borderRadius: 20, background: 'var(--bg-cream)', border: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, fontSize: '0.88rem', color: 'var(--primary-dark)' }}
                onClick={() => setCustomOn((v) => !v)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={16} color="var(--logo-red)" /> Customize This Garment (Fit / Monogram)
                </span>
                <span>{customOn ? 'Hide' : 'Enable'}</span>
              </button>
              {customOn && (
                <div style={{ marginTop: 14 }}>
                  <CustomizationControls value={customCfg} onChange={setCustomCfg} />
                </div>
              )}
            </div>

            {/* CTA Buttons (Disabled if selected Color + Size is Out of Stock) */}
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button
                type="button"
                disabled={isOutOfStock}
                className="btn btn-primary btn-lg"
                style={{
                  flex: 1,
                  opacity: isOutOfStock ? 0.5 : 1,
                  cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                }}
                onClick={() => {
                  const ok = addToCart(liveProduct, {
                    size: chosenSize,
                    color: chosenColor,
                    qty: safeQty,
                    custom: customOn ? customCfg : null,
                  });
                  if (ok) setActiveProduct(null);
                }}
              >
                {isOutOfStock
                  ? 'Out of Stock'
                  : `Add to Bag • ${formatINR((unitPrice + extra) * safeQty)}`}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ width: 52, padding: 0 }}
                aria-label="Wishlist"
                onClick={() => toggleWishlist(activeProduct.id)}
              >
                <Heart size={20} fill={isSaved ? 'var(--logo-red)' : 'none'} color={isSaved ? 'var(--logo-red)' : 'currentColor'} />
              </button>
            </div>

            {/* Specs Accordions */}
            <div style={{ marginTop: 22 }}>
              {[
                { id: 'fabric', title: 'Fabric & Craft Specifications', body: `Primary Textile: ${activeProduct.fabric} (${activeProduct.gsm}). Fit: ${activeProduct.fit}. Hand-finished at Vishal Rajasthan Emporium Jaipur atelier with reinforced French seams.` },
                { id: 'care', title: 'Garment Care Instructions', body: activeProduct.care },
                { id: 'shipping', title: 'Delivery & 7-Day Free Size Exchanges', body: 'Ready-to-wear orders dispatch in 24–48 hours. Custom-tailored / monogrammed pieces ship in 4–6 working days. Complimentary doorstep size exchange within 7 days across India.' },
              ].map((sec) => (
                <div key={sec.id} className="accordion-item">
                  <button
                    type="button"
                    className="accordion-trigger"
                    onClick={() => setOpenAcc(openAcc === sec.id ? '' : sec.id)}
                  >
                    <span>{sec.title}</span>
                    {openAcc === sec.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {openAcc === sec.id && <div className="accordion-body">{sec.body}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews section */}
        <div style={{ padding: '12px clamp(20px,3vw,36px) 0', borderTop: '1px solid var(--border-subtle)', marginTop: 8 }}>
          <h3 style={{ fontSize: '1.35rem', marginBottom: 16 }}>Patron Reviews ({activeProduct.reviews})</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            {SAMPLE_REVIEWS.map((r) => (
              <div key={r.id} style={{ background: 'var(--bg-cream)', borderRadius: 20, padding: 16, border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} size={13} fill="var(--gold-antique)" color="var(--gold-antique)" />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{r.date}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>{r.title}</div>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', lineHeight: 1.55, marginBottom: 10 }}>{r.body}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={r.photo} alt="" style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover' }} />
                  <div style={{ fontSize: '0.76rem' }}>
                    <strong>{r.author}</strong> • {r.city}
                    <div style={{ color: 'var(--success-sage)', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <CheckCircle2 size={11} /> Verified Buyer
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sticky Mobile Bottom Add to Cart Bar */}
        <div className="mobile-sticky-pdp-bar">
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              {chosenColor?.name} • {chosenSize}
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
              {formatINR((unitPrice + extra) * safeQty)}
            </div>
          </div>
          <button
            type="button"
            disabled={isOutOfStock}
            className="btn btn-primary"
            style={{ opacity: isOutOfStock ? 0.5 : 1, cursor: isOutOfStock ? 'not-allowed' : 'pointer' }}
            onClick={() => {
              const ok = addToCart(liveProduct, {
                size: chosenSize,
                color: chosenColor,
                qty: safeQty,
                custom: customOn ? customCfg : null,
              });
              if (ok) setActiveProduct(null);
            }}
          >
            {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const SizeGuideModal = () => {
  const { sizeGuideOpen, setSizeGuideOpen } = useStore();
  const [unit, setUnit] = useState('in');

  if (!sizeGuideOpen) return null;

  const toVal = (inches) => (unit === 'in' ? `${inches}"` : `${Math.round(inches * 2.54)} cm`);
  const rows = [
    { sz: 'XS', chest: 36, waist: 30, hip: 36, len: 40 },
    { sz: 'S', chest: 38, waist: 32, hip: 38, len: 41 },
    { sz: 'M', chest: 40, waist: 34, hip: 40, len: 42 },
    { sz: 'L', chest: 42, waist: 36, hip: 42, len: 43 },
    { sz: 'XL', chest: 44, waist: 38, hip: 44, len: 44 },
    { sz: 'XXL', chest: 46, waist: 40, hip: 46, len: 45 },
  ];

  return (
    <div className="modal-backdrop" style={{ zIndex: 310 }} onClick={() => setSizeGuideOpen(false)}>
      <div className="modal-sheet modal-sheet-sm" style={{ padding: 28 }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-float" style={{ position: 'absolute', right: 14, top: 14, float: 'none', margin: 0 }} onClick={() => setSizeGuideOpen(false)}>
          <X size={18} />
        </button>

        <span className="eyebrow">Atelier Fit Chart</span>
        <h3 style={{ fontSize: '1.55rem', margin: '8px 0 12px' }}>Interactive Size Guide</h3>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>Model is 5'11" (180 cm), wearing size M.</span>
          <div className="kids-tabs">
            <button type="button" className={`kids-tab-btn ${unit === 'in' ? 'active' : ''}`} style={{ minHeight: 34, padding: '0 14px', fontSize: '0.8rem' }} onClick={() => setUnit('in')}>
              Inches
            </button>
            <button type="button" className={`kids-tab-btn ${unit === 'cm' ? 'active' : ''}`} style={{ minHeight: 34, padding: '0 14px', fontSize: '0.8rem' }} onClick={() => setUnit('cm')}>
              CM
            </button>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Size</th>
                <th>Chest</th>
                <th>Waist</th>
                <th>Hip</th>
                <th>Length</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.sz}>
                  <td><strong>{r.sz}</strong></td>
                  <td>{toVal(r.chest)}</td>
                  <td>{toVal(r.waist)}</td>
                  <td>{toVal(r.hip)}</td>
                  <td>{toVal(r.len)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 14 }}>
          Between sizes? Choose <strong>Custom Tailored</strong> in the Bespoke Lab or enjoy 7-Day Free Size Exchanges.
        </p>
      </div>
    </div>
  );
};
