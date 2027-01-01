import React, { useState } from 'react';
import { Heart, Star, Scissors, Droplets, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import { getVariant, getColorStock, getTotalStock, getStockStatus, getEffectivePrice } from '../utils/variantUtils';
import KidsGarmentArt from './KidsGarmentArt';

// Avoid downloading & decoding duplicate hover images on touch phones
const canHoverDevice =
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
    : true;

export const ProductCard = React.memo(({ product }) => {
  const { wishlist, toggleWishlist, addToCart, setActiveProduct, setCustomizeProduct } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const isSaved = wishlist.includes(product.id);
  const currentColor = product.colors?.[selectedColorIdx] || product.colors?.[0];

  // Serve lightweight 400px thumbnail on grid cards when available, with lazy loading
  const primaryImg =
    currentColor?.thumbImage || currentColor?.image || product.thumbnails?.[0] || product.images?.[0];
  const hoverImg =
    currentColor?.hoverImage || product.thumbnails?.[1] || product.images?.[1] || primaryImg;

  const totalStock = getTotalStock(product);
  const colorStock = getColorStock(product, currentColor?.name);
  const firstInStockSize =
    product.sizes.find((sz) => {
      const v = getVariant(product, currentColor?.name, sz);
      return !v || v.stock > 0;
    }) || product.sizes[0];

  const defaultVariant = getVariant(product, currentColor?.name, firstInStockSize);
  const displayPrice = getEffectivePrice(product, defaultVariant);
  const stockState = getStockStatus(defaultVariant ? defaultVariant.stock : colorStock);
  const isAllOut = totalStock === 0 || colorStock === 0;

  const discountPct =
    product.comparePrice && product.comparePrice > displayPrice
      ? Math.round(((product.comparePrice - displayPrice) / product.comparePrice) * 100)
      : 0;

  return (
    <article className="product-card" data-product-id={product.id}>
      <div
        className="product-media"
        onClick={() => setActiveProduct(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setActiveProduct(product)}
        aria-label={`View ${product.name}`}
      >
        {product.kidsArt ? (
          <>
            <div className="product-img product-img-primary">
              <KidsGarmentArt
                art={{
                  ...product.kidsArt,
                  primary: currentColor?.hex || product.kidsArt.primary,
                }}
                title={product.name}
              />
            </div>
            {canHoverDevice && (
              <div className="product-img product-img-hover">
                <KidsGarmentArt
                  art={{
                    ...product.kidsArt,
                    primary: currentColor?.hex || product.kidsArt.primary,
                  }}
                  title={product.name}
                  isHover
                />
              </div>
            )}
          </>
        ) : (
          <>
            <img
              src={primaryImg}
              alt={product.name}
              className="product-img product-img-primary"
              loading="lazy"
              decoding="async"
              style={isAllOut ? { filter: 'grayscale(35%) opacity(0.75)' } : undefined}
            />
            {canHoverDevice && (
              <img
                src={hoverImg}
                alt={`${product.name} alternate view`}
                className="product-img product-img-hover"
                loading="lazy"
                decoding="async"
              />
            )}
          </>
        )}

        {/* Top badges & Wishlist */}
        <div className="product-media-top">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
            <span className="gsm-badge">{product.gsm || product.fabric}</span>
            {isAllOut ? (
              <span className="status-pill status-pending" style={{ fontSize: '0.66rem' }}>
                Out of Stock
              </span>
            ) : stockState.level === 'low' ? (
              <span className="status-pill status-tailoring" style={{ fontSize: '0.66rem' }}>
                {stockState.label}
              </span>
            ) : (
              discountPct >= 15 && (
                <span className="heritage-badge" style={{ background: 'rgba(255,253,249,0.92)' }}>
                  {discountPct}% OFF
                </span>
              )
            )}
          </div>
          <button
            type="button"
            className={`wishlist-btn ${isSaved ? 'saved' : ''}`}
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
          >
            <Heart size={17} fill={isSaved ? 'currentColor' : 'none'} strokeWidth={1.8} />
          </button>
        </div>

        {/* Hover Quick-Add Size Pills (with OOS sizes visually disabled) */}
        <div className="product-quick-bar" onClick={(e) => e.stopPropagation()}>
          <div className="quick-size-row" aria-label="Quick add size">
            {product.sizes.slice(0, 6).map((sz) => {
              const v = getVariant(product, currentColor?.name, sz);
              const oos = v ? Number(v.stock) === 0 : false;
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={oos}
                  className="quick-size-pill"
                  title={oos ? `${sz} — Out of Stock` : `Quick add size ${sz} (${v ? v.stock : 'available'})`}
                  style={
                    oos
                      ? { opacity: 0.35, textDecoration: 'line-through', cursor: 'not-allowed' }
                      : undefined
                  }
                  onClick={() => addToCart(product, { size: sz, color: currentColor })}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-cat-label">
            {product.kidGroup ? `${product.kidGroup} • ${product.category}` : product.category}
          </span>
          <span className="product-rating">
            <Star size={12} fill="var(--gold-antique)" color="var(--gold-antique)" />
            {product.rating}
          </span>
        </div>

        <h3 className="product-title" onClick={() => setActiveProduct(product)}>
          {product.name}
        </h3>

        <div className="product-price-row">
          <span className="product-price">{formatINR(displayPrice)}</span>
          {product.comparePrice && product.comparePrice > displayPrice && (
            <span className="product-compare">{formatINR(product.comparePrice)}</span>
          )}
        </div>

        {/* Swatch dots (instant image swap + color OOS fade) */}
        {product.colors?.length > 0 && (
          <div className="swatch-row" aria-label="Select color swatch">
            {product.colors.map((c, idx) => {
              const cOut = getColorStock(product, c.name) === 0;
              return (
                <button
                  key={c.name}
                  type="button"
                  className={`swatch-dot ${idx === selectedColorIdx ? 'active' : ''}`}
                  style={{
                    backgroundColor: c.hex,
                    opacity: cOut ? 0.35 : 1,
                  }}
                  title={cOut ? `${c.name} (Out of Stock)` : c.name}
                  aria-label={`Select color ${c.name}`}
                  onClick={() => setSelectedColorIdx(idx)}
                />
              );
            })}
            <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', marginLeft: 4 }}>
              {currentColor?.name}
            </span>
          </div>
        )}

        {/* Kids easy-care tags */}
        {product.careTags?.length > 0 && (
          <div className="care-tags">
            <span className="care-pill">
              <Sparkles size={10} /> {product.fabric}
            </span>
            {product.careTags.slice(0, 1).map((tag) => (
              <span key={tag} className="care-pill">
                <Droplets size={10} /> {tag}
              </span>
            ))}
          </div>
        )}

        <div className="card-footer-actions">
          <button
            type="button"
            className="quick-customize-btn"
            onClick={() => setCustomizeProduct(product)}
          >
            <Scissors size={13} />
            Quick Customize
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={isAllOut}
            style={{
              minHeight: 38,
              padding: '0 14px',
              opacity: isAllOut ? 0.5 : 1,
              cursor: isAllOut ? 'not-allowed' : 'pointer',
            }}
            onClick={() => addToCart(product, { size: firstInStockSize, color: currentColor })}
          >
            {isAllOut ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  );
});

export default ProductCard;
