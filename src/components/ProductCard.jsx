import React, { useState } from 'react';
import { Heart, Star, Scissors, Droplets, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import KidsGarmentArt from './KidsGarmentArt';

export const ProductCard = ({ product }) => {
  const { wishlist, toggleWishlist, addToCart, setActiveProduct, setCustomizeProduct } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const isSaved = wishlist.includes(product.id);
  const currentColor = product.colors?.[selectedColorIdx] || product.colors?.[0];
  const primaryImg = currentColor?.image || product.images?.[0];
  const hoverImg = currentColor?.hoverImage || product.images?.[1] || primaryImg;
  const discountPct =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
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
          </>
        ) : (
          <>
            <img src={primaryImg} alt={product.name} className="product-img product-img-primary" loading="eager" />
            <img src={hoverImg} alt={`${product.name} alternate view`} className="product-img product-img-hover" loading="eager" />
          </>
        )}

        {/* Top badges & Wishlist */}
        <div className="product-media-top">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
            <span className="gsm-badge">{product.gsm || product.fabric}</span>
            {discountPct >= 15 && (
              <span className="heritage-badge" style={{ background: 'rgba(255,253,249,0.92)' }}>
                {discountPct}% OFF
              </span>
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

        {/* Hover Quick-Add Size Pills */}
        <div className="product-quick-bar" onClick={(e) => e.stopPropagation()}>
          <div className="quick-size-row" aria-label="Quick add size">
            {product.sizes.slice(0, 6).map((sz) => (
              <button
                key={sz}
                type="button"
                className="quick-size-pill"
                title={`Quick add size ${sz}`}
                onClick={() => addToCart(product, { size: sz, color: currentColor })}
              >
                {sz}
              </button>
            ))}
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
          <span className="product-price">{formatINR(product.price)}</span>
          {product.comparePrice && (
            <span className="product-compare">{formatINR(product.comparePrice)}</span>
          )}
        </div>

        {/* Swatch dots (instant image swap) */}
        {product.colors?.length > 0 && (
          <div className="swatch-row" aria-label="Select color swatch">
            {product.colors.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                className={`swatch-dot ${idx === selectedColorIdx ? 'active' : ''}`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
                aria-label={`Select color ${c.name}`}
                onClick={() => setSelectedColorIdx(idx)}
              />
            ))}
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
            style={{ minHeight: 38, padding: '0 14px' }}
            onClick={() => addToCart(product, { size: product.sizes[1] || product.sizes[0], color: currentColor })}
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
