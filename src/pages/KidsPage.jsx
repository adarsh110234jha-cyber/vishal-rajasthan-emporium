import React, { useState, useMemo } from 'react';
import { Sparkles, Droplets, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import WaveDivider from '../components/WaveDivider';
import ProductCard from '../components/ProductCard';
import { TrustStrip } from '../components/GlobalChrome';

const KID_SUB_CATS = ['All', 'Ethnic & Festive', 'Sets & Co-ords', 'Tees & Tops', 'Bottoms', 'Jackets'];
const AGE_SIZES = ['2–3Y', '4–5Y', '6–7Y', '8–9Y', '10–12Y', '13–14Y'];

export const KidsPage = () => {
  const { products, siteConfig } = useStore();
  const [group, setGroup] = useState('All Kids');
  const [subCat, setSubCat] = useState('All');
  const [age, setAge] = useState('');

  const kidSubCats = (siteConfig.categories?.kids || []).filter((c) => c.visible !== false);
  const ct = siteConfig.collectionText;

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (p.gender !== 'kids') return false;
      if (group !== 'All Kids' && p.kidGroup !== group) return false;
      if (subCat !== 'All' && p.category !== subCat) return false;
      if (age && !p.sizes.includes(age)) return false;
      return true;
    });
  }, [products, group, subCat, age]);

  return (
    <div className="page-enter">
      <section className="collection-hero">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 28 }}>
            <div style={{ maxWidth: 620 }}>
              <span className="eyebrow eyebrow-light">{ct.kidsEyebrow}</span>
              <h1 style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.6rem)', color: 'var(--ink-on-dark)', margin: '12px 0 14px' }}>
                {ct.kidsHeading}
              </h1>
              <p style={{ color: 'var(--ink-on-dark-muted)', fontSize: '1rem', lineHeight: 1.65 }}>
                {ct.kidsCopy}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
                <span className="gsm-badge" style={{ background: 'rgba(243,236,226,0.14)', color: 'var(--sand-divider)', borderColor: 'rgba(231,216,195,0.28)' }}>
                  <Sparkles size={13} style={{ marginRight: 6 }} /> 100% Pure Cotton
                </span>
                <span className="gsm-badge" style={{ background: 'rgba(243,236,226,0.14)', color: 'var(--sand-divider)', borderColor: 'rgba(231,216,195,0.28)' }}>
                  <Droplets size={13} style={{ marginRight: 6 }} /> Easy Machine Wash
                </span>
                <span className="gsm-badge" style={{ background: 'rgba(243,236,226,0.14)', color: 'var(--sand-divider)', borderColor: 'rgba(231,216,195,0.28)' }}>
                  <ShieldCheck size={13} style={{ marginRight: 6 }} /> Skin-Safe Natural Dyes
                </span>
              </div>
            </div>

            <div className="kids-tabs" style={{ background: 'rgba(255,253,249,0.96)' }}>
              {['All Kids', 'Boys', 'Girls'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`kids-tab-btn ${group === tab ? 'active' : ''}`}
                  onClick={() => setGroup(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <WaveDivider topColor="var(--primary-dark)" bottomColor="var(--bg-cream)" variant={3} />

      <section style={{ padding: 'clamp(28px, 4vw, 48px) 0 68px' }}>
        <div className="container">
          {/* Sub-category Pills */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
            <div className="sub-pill-strip" style={{ padding: 0 }}>
              {kidSubCats.map((c) => (
                <button
                  key={c.id || c.value}
                  type="button"
                  className={`sub-pill ${subCat === c.value ? 'active' : ''}`}
                  onClick={() => setSubCat(c.value)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              <strong>{filtered.length}</strong> outfits
            </span>
          </div>

          {/* Age / Size Selector */}
          <div
            style={{
              background: 'var(--surface-pure)',
              borderRadius: 'var(--radius-lg)',
              padding: '16px 20px',
              marginBottom: 28,
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--primary-dark)', marginRight: 6 }}>
              Filter by Age:
            </span>
            <button
              type="button"
              className={`option-pill ${age === '' ? 'active' : ''}`}
              style={{ minHeight: 36, padding: '0 14px', fontSize: '0.8rem' }}
              onClick={() => setAge('')}
            >
              All Ages
            </button>
            {AGE_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                className={`option-pill ${age === sz ? 'active' : ''}`}
                style={{ minHeight: 36, padding: '0 14px', fontSize: '0.8rem' }}
                onClick={() => setAge(age === sz ? '' : sz)}
              >
                {sz}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="admin-card" style={{ textAlign: 'center', padding: 48 }}>
              <h3>No kids styles match this filter</h3>
              <p style={{ color: 'var(--ink-secondary)', margin: '8px 0 18px' }}>Try clearing the age or sub-category filter.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setGroup('All Kids');
                  setSubCat('All');
                  setAge('');
                }}
              >
                View All Kids Wear
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <TrustStrip />
    </div>
  );
};

export default KidsPage;
