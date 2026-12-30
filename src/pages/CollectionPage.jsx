import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import WaveDivider from '../components/WaveDivider';
import ProductCard from '../components/ProductCard';
import { TrustStrip } from '../components/GlobalChrome';

const MEN_CATS = ['All', 'Kurtas & Ethnic', 'Shirts', 'Hoodies & Tees', 'Jackets & Coats', 'Trousers & Denim', 'Accessories'];
const WOMEN_CATS = ['All', 'Suits & Kurtis', 'Sarees & Lehengas', 'Co-ord Sets', 'Dresses & Tops', 'Jackets & Shawls', 'Wide-Leg Trousers', 'Accessories'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const FITS = ['Relaxed', 'Oversized', 'Regular'];
const SWATCHES = [
  { name: 'Deep Bordeaux', hex: '#531B24' },
  { name: 'Wine Crimson', hex: '#6A2931' },
  { name: 'Warm Sand', hex: '#C6B7A2' },
  { name: 'Cream Ivory', hex: '#E7D8C3' },
];

export const CollectionPage = ({ gender = 'men' }) => {
  const { products, addToCart, siteConfig } = useStore();
  const [searchParams] = useSearchParams();
  const isMen = gender === 'men';

  const catList = ((isMen ? siteConfig.categories?.men : siteConfig.categories?.women) || []).filter(
    (c) => c.visible !== false
  );
  const categories = catList.length ? catList : [{ label: 'All', value: 'All' }];
  const initialCat = searchParams.get('cat');

  const [selectedCat, setSelectedCat] = useState(
    initialCat && categories.some((c) => c.value === initialCat) ? initialCat : 'All'
  );
  const [maxPrice, setMaxPrice] = useState(20000);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedFit, setSelectedFit] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedFabric, setSelectedFabric] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const paramCat = searchParams.get('cat');
    if (paramCat && categories.some((c) => c.value === paramCat)) {
      setSelectedCat(paramCat);
    }
  }, [searchParams, gender]);

  const genderProducts = useMemo(
    () => products.filter((p) => p.gender === gender),
    [products, gender]
  );

  const fabrics = useMemo(
    () => Array.from(new Set(genderProducts.map((p) => p.fabric))),
    [genderProducts]
  );

  const filtered = useMemo(() => {
    let list = genderProducts.filter((p) => {
      if (selectedCat !== 'All' && p.category !== selectedCat) return false;
      if (p.price > maxPrice) return false;
      if (selectedSizes.length > 0 && !selectedSizes.some((s) => p.sizes.includes(s))) return false;
      if (selectedFit && p.fit !== selectedFit) return false;
      if (selectedFabric && p.fabric !== selectedFabric) return false;
      if (
        selectedColor &&
        !p.colors?.some((c) => c.hex.toLowerCase() === selectedColor.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest') list = [...list].sort((a, b) => (b.newest ? 1 : 0) - (a.newest ? 1 : 0));
    else if (sortBy === 'bestselling') list = [...list].sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0));
    return list;
  }, [genderProducts, selectedCat, maxPrice, selectedSizes, selectedFit, selectedFabric, selectedColor, sortBy]);

  const resetFilters = () => {
    setSelectedCat('All');
    setMaxPrice(20000);
    setSelectedSizes([]);
    setSelectedFit('');
    setSelectedColor('');
    setSelectedFabric('');
    setSortBy('featured');
  };

  const toggleSize = (s) =>
    setSelectedSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  // Womenswear "Shop the Look" outfit pairing
  const pairedLookTop = products.find((p) => p.id === 'vre-w-04');
  const pairedLookBottom = products.find((p) => p.id === 'vre-w-07');
  const ct = siteConfig.collectionText;

  return (
    <div className="page-enter">
      {/* Curved Editorial Header Banner */}
      <section className="collection-hero">
        <div className="container">
          <div className="collection-hero-inner">
            <div>
              <span className="eyebrow eyebrow-light">
                {isMen ? ct.menEyebrow : ct.womenEyebrow}
              </span>
              <h1 style={{ fontSize: 'clamp(2.3rem, 4.4vw, 3.8rem)', color: 'var(--ink-on-dark)', margin: '12px 0 14px' }}>
                {isMen ? ct.menHeading : ct.womenHeading}
              </h1>
              <p style={{ color: 'var(--ink-on-dark-muted)', fontSize: '1rem', maxWidth: 480, lineHeight: 1.65 }}>
                {isMen ? ct.menCopy : ct.womenCopy}
              </p>
            </div>
            <div className="collection-hero-img">
              <img
                src={isMen ? ct.menBanner || './images/men-banner.jpg' : ct.womenBanner || './images/women-banner.jpg'}
                alt={isMen ? ct.menHeading : ct.womenHeading}
              />
            </div>
          </div>
        </div>
      </section>

      <WaveDivider topColor="var(--primary-dark)" bottomColor="var(--bg-cream)" variant={isMen ? 2 : 1} />

      <section style={{ padding: 'clamp(28px, 4vw, 48px) 0 64px' }}>
        <div className="container">
          {/* Sub-category Pills */}
          <div className="sub-pill-strip" role="tablist" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                key={cat.id || cat.value}
                type="button"
                role="tab"
                aria-selected={selectedCat === cat.value}
                className={`sub-pill ${selectedCat === cat.value ? 'active' : ''}`}
                onClick={() => setSelectedCat(cat.value)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Toolbar */}
          <div className="catalog-toolbar" style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSidebarOpen((v) => !v)}
              >
                <SlidersHorizontal size={14} /> {sidebarOpen ? 'Hide Filters' : 'Show Filters'}
              </button>
              <span style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                Showing <strong>{filtered.length}</strong> silhouettes
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label htmlFor="sort-select" style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 600 }}>Sort:</label>
              <select
                id="sort-select"
                className="select-pill"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="bestselling">Best Selling</option>
              </select>
            </div>
          </div>

          {/* Main Sidebar + Grid */}
          <div className={`catalog-layout ${sidebarOpen ? '' : 'no-sidebar'}`}>
            {sidebarOpen && (
              <aside className="filter-sidebar" aria-label="Product filters">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <h3 style={{ fontSize: '1.1rem' }}>Refine</h3>
                  <button
                    type="button"
                    style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary-accent)', textDecoration: 'underline' }}
                    onClick={resetFilters}
                  >
                    Clear All
                  </button>
                </div>

                {/* Price Range */}
                <div className="filter-group">
                  <div className="filter-title">
                    <span>Max Price</span>
                    <span>{formatINR(maxPrice)}</span>
                  </div>
                  <input
                    type="range"
                    min="1500"
                    max="20000"
                    step="500"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="price-slider"
                    aria-label="Maximum price in rupees"
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                    <span>₹1,500</span>
                    <span>₹20,000</span>
                  </div>
                </div>

                {/* Size */}
                <div className="filter-group">
                  <div className="filter-title"><span>Size</span></div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`option-pill ${selectedSizes.includes(s) ? 'active' : ''}`}
                        style={{ minHeight: 34, padding: '0 12px', fontSize: '0.78rem' }}
                        onClick={() => toggleSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Swatches */}
                <div className="filter-group">
                  <div className="filter-title">
                    <span>Tone</span>
                    {selectedColor && (
                      <button type="button" onClick={() => setSelectedColor('')} style={{ color: 'var(--ink-muted)' }}>
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <div className="swatch-row">
                    {SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        className={`swatch-dot ${selectedColor === sw.hex ? 'active' : ''}`}
                        style={{ backgroundColor: sw.hex, width: 26, height: 26 }}
                        title={sw.name}
                        onClick={() => setSelectedColor(selectedColor === sw.hex ? '' : sw.hex)}
                      />
                    ))}
                  </div>
                </div>

                {/* Fit */}
                <div className="filter-group">
                  <div className="filter-title"><span>Fit</span></div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {FITS.map((f) => (
                      <button
                        key={f}
                        type="button"
                        className={`option-pill ${selectedFit === f ? 'active' : ''}`}
                        style={{ minHeight: 34, padding: '0 12px', fontSize: '0.78rem' }}
                        onClick={() => setSelectedFit(selectedFit === f ? '' : f)}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fabric */}
                <div className="filter-group">
                  <div className="filter-title"><span>Fabric</span></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {fabrics.map((fab) => (
                      <button
                        key={fab}
                        type="button"
                        style={{
                          textAlign: 'left',
                          fontSize: '0.82rem',
                          fontWeight: selectedFabric === fab ? 700 : 500,
                          color: selectedFabric === fab ? 'var(--primary-dark)' : 'var(--ink-secondary)',
                          padding: '5px 10px',
                          borderRadius: 10,
                          background: selectedFabric === fab ? 'var(--sand-divider)' : 'transparent',
                        }}
                        onClick={() => setSelectedFabric(selectedFabric === fab ? '' : fab)}
                      >
                        {fab}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>
            )}

            <div>
              {filtered.length === 0 ? (
                <div className="admin-card" style={{ textAlign: 'center', padding: 48 }}>
                  <h3 style={{ marginBottom: 8 }}>No matching garments</h3>
                  <p style={{ color: 'var(--ink-secondary)', marginBottom: 18 }}>
                    Adjust your price range, size, or fabric filters to explore more pieces.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className={`product-grid ${sidebarOpen ? 'product-grid-3' : ''}`}>
                  {filtered.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}

              {/* Womenswear Special: Shop the Look Paired Outfit Strip */}
              {!isMen && pairedLookTop && pairedLookBottom && (
                <div
                  style={{
                    marginTop: 44,
                    background: 'var(--sand-divider)',
                    borderRadius: 'var(--radius-xl)',
                    padding: 'clamp(22px, 3vw, 34px)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: 24,
                    alignItems: 'center',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <span className="heritage-badge" style={{ marginBottom: 8 }}>
                      <Sparkles size={11} /> Curated Pairing
                    </span>
                    <h3 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', marginBottom: 10 }}>
                      Shop the Look: Evening Velvet & Pearl Silk
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginBottom: 18 }}>
                      Pair our embroidered Udaivilas Zardozi Velvet Jacket with liquid-drape Ivory Silk Wide-Leg Trousers for an effortless royal silhouette.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        addToCart(pairedLookTop, { size: 'M' });
                        addToCart(pairedLookBottom, { size: 'M' });
                      }}
                    >
                      Add Complete Look • {formatINR(pairedLookTop.price + pairedLookBottom.price)}
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <img src={pairedLookTop.images[0]} alt={pairedLookTop.name} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 20 }} />
                    <img src={pairedLookBottom.images[0]} alt={pairedLookBottom.name} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 20 }} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />
    </div>
  );
};

export default CollectionPage;
