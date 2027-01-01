import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, X, ArrowRight, Scissors, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import WaveDivider from '../components/WaveDivider';
import ProductCard from '../components/ProductCard';
import { CustomizationControls } from '../components/Modals';
import { TrustStrip } from '../components/GlobalChrome';

export const HomePage = () => {
  const { products, addToCart, setActiveProduct, siteConfig } = useStore();
  const navigate = useNavigate();
  const [activeHotspot, setActiveHotspot] = useState('bandhgala');
  const [stlExpanded, setStlExpanded] = useState(false);
  const [stlVisible, setStlVisible] = useState(false);

  const ht = siteConfig.homeText;
  const visibleShapes = (siteConfig.curatedShapes || []).filter((s) => s.visible !== false);
  const sectionOrder = (siteConfig.homeSectionOrder || []).filter((s) => s.visible !== false);

  // Show compact Shop the Look pill only after scrolling past hero
  useEffect(() => {
    let ticking = false;
    let last = window.scrollY > 560;
    setStlVisible(last);
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const next = window.scrollY > 560;
        if (next !== last) {
          last = next;
          setStlVisible(next);
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Inline Bespoke Lab state
  const featuredBandhgala = products.find((p) => p.id === 'vre-m-02') || products[0];
  const featuredSaree = products.find((p) => p.id === 'vre-w-02') || products[1];
  const [bespokeTargetId, setBespokeTargetId] = useState(featuredBandhgala?.id);
  const [bespokeCfg, setBespokeCfg] = useState({
    fit: 'Custom Tailored',
    monogramEnabled: true,
    monogramText: 'VRE',
    sleeve: 'Standard',
    hem: 'Standard',
    fabric: 'Mulberry Raw Silk',
  });

  const bespokeTarget = products.find((p) => p.id === bespokeTargetId) || featuredBandhgala;
  const bespokeExtra =
    (bespokeCfg.fit === 'Custom Tailored' ? 450 : 0) +
    (bespokeCfg.monogramEnabled && bespokeCfg.monogramText ? 350 : 0);

  const featuredDrops = products.filter((p) => p.featured).slice(0, 8);

  // Scroll reveal observer
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sectionOrder.length]);

  const hotspots = [
    {
      id: 'bandhgala',
      x: '37%',
      y: '41%',
      label: ht.hotspot1Label || 'In This Look',
      product: featuredBandhgala,
      cardPos: { left: '12px', top: '48%' },
    },
    {
      id: 'saree',
      x: '65%',
      y: '54%',
      label: ht.hotspot2Label || 'In This Look',
      product: featuredSaree,
      cardPos: { right: '14px', top: '20%' },
    },
  ];

  const handleShopFullLook = () => {
    if (featuredBandhgala) addToCart(featuredBandhgala, { size: 'L' });
    if (featuredSaree) addToCart(featuredSaree, { size: 'M' });
  };

  // Modular section renderer driven directly by siteConfig.homeSectionOrder
  const renderSection = (id) => {
    switch (id) {
      case 'hero':
        return (
          <React.Fragment key="hero">
            <section className="hero-section">
              <div className="hero-bg-ornament" aria-hidden="true" />
              <div className="container">
                <div className="hero-grid">
                  <div>
                    <span className="eyebrow eyebrow-light">{ht.heroBadge}</span>
                    <h1 className="hero-title">
                      {ht.heroHeadlinePrefix}{' '}
                      <em>{ht.heroHeadlineItalic}</em>{' '}
                      {ht.heroHeadlineSuffix}
                    </h1>
                    <p className="hero-copy">{ht.heroSubheadline}</p>

                    <div className="hero-ctas">
                      <a href="#bespoke-lab" className="btn btn-sand btn-lg">
                        <Scissors size={17} /> {ht.heroPrimaryCta}
                      </a>
                      <Link to="/menswear" className="btn btn-outline-light btn-lg">
                        {ht.heroSecondaryCta} <ArrowRight size={17} />
                      </Link>
                      <Link to="/womenswear" className="btn btn-outline-light btn-lg">
                        {ht.heroTertiaryCta}
                      </Link>
                    </div>

                    <div className="hero-stats-row">
                      {(ht.heroStats || []).map((st, idx) => (
                        <div key={idx} className="hero-stat">
                          <strong>{st.value}</strong>
                          <span>{st.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="hero-visual-wrap">
                    <div className="hero-arch-frame">
                      <img
                        src={ht.heroImage || './images/hero-editorial.jpg'}
                        alt={siteConfig.store.fullName}
                        fetchPriority="high"
                        decoding="async"
                      />

                      {hotspots.map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          className={`hotspot-pin ${activeHotspot === h.id ? 'active' : ''}`}
                          style={{ left: h.x, top: h.y }}
                          onClick={() => setActiveHotspot(activeHotspot === h.id ? '' : h.id)}
                          aria-label={`Inspect ${h.product?.name}`}
                        >
                          {activeHotspot === h.id ? <X size={16} /> : <Plus size={18} />}
                        </button>
                      ))}

                      {hotspots.map(
                        (h) =>
                          activeHotspot === h.id &&
                          h.product && (
                            <div key={`card-${h.id}`} className="hotspot-card" style={h.cardPos}>
                              <div className="hotspot-card-row">
                                <img src={h.product.images[0]} alt={h.product.name} loading="lazy" decoding="async" />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--logo-red)', letterSpacing: '0.08em' }}>
                                    {h.label}
                                  </div>
                                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.88rem', fontWeight: 600, lineHeight: 1.2 }}>
                                    {h.product.name}
                                  </div>
                                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary-dark)', marginTop: 2 }}>
                                    {formatINR(h.product.price)}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                style={{ width: '100%', marginTop: 10, minHeight: 34 }}
                                onClick={() => setActiveProduct(h.product)}
                              >
                                Quick View
                              </button>
                            </div>
                          )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <WaveDivider topColor="var(--primary-dark)" bottomColor="var(--bg-cream)" variant={1} />
          </React.Fragment>
        );

      case 'shapes':
        return (
          <section key="shapes" style={{ padding: 'clamp(36px, 5vw, 60px) 0 18px' }}>
            <div className="container reveal visible">
              <div className="section-header" style={{ marginBottom: 22 }}>
                <div>
                  <span className="eyebrow">{ht.shapesEyebrow}</span>
                  <h2 className="section-title">{ht.shapesHeading}</h2>
                </div>
                <Link to="/womenswear" className="btn btn-outline btn-sm">
                  {ht.shapesCta} <ArrowRight size={14} />
                </Link>
              </div>

              <div className="curated-shapes-strip">
                {visibleShapes.map((shape) => (
                  <button
                    key={shape.id}
                    type="button"
                    className="shape-pill-card"
                    onClick={() => navigate(shape.route || '/menswear')}
                  >
                    <span className="shape-pill-thumb">
                      <img src={shape.image || './images/men-bandhgala-wine.jpg'} alt={shape.label} loading="lazy" decoding="async" />
                    </span>
                    <span>
                      <span className="shape-pill-title">{shape.label}</span>
                      <span className="shape-pill-count">{shape.subtitle}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        );

      case 'featured':
        return (
          <section key="featured" style={{ padding: 'clamp(36px, 5vw, 68px) 0' }}>
            <div className="container reveal visible">
              <div className="section-header">
                <div>
                  <span className="eyebrow">{ht.featuredEyebrow}</span>
                  <h2 className="section-title">{ht.featuredHeading}</h2>
                  <p className="section-subtitle">{ht.featuredSubtitle}</p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link to="/menswear" className="btn btn-outline btn-sm">Shop Men</Link>
                  <Link to="/womenswear" className="btn btn-outline btn-sm">Shop Women</Link>
                  <Link to="/kids" className="btn btn-outline btn-sm">Shop Kids</Link>
                </div>
              </div>

              <div className="product-grid">
                {featuredDrops.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>
            </div>
          </section>
        );

      case 'bespoke':
        return (
          <React.Fragment key="bespoke">
            <WaveDivider topColor="var(--bg-cream)" bottomColor="var(--sand-divider)" variant={2} />
            <section id="bespoke-lab" className="bespoke-section">
              <div className="container reveal visible">
                <div className="section-header">
                  <div>
                    <span className="eyebrow">{ht.bespokeEyebrow}</span>
                    <h2 className="section-title">{ht.bespokeHeading}</h2>
                    <p className="section-subtitle">{ht.bespokeSubtitle}</p>
                  </div>
                  <div className="kids-tabs">
                    {[featuredBandhgala, featuredSaree].filter(Boolean).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`kids-tab-btn ${bespokeTarget?.id === item.id ? 'active' : ''}`}
                        onClick={() => setBespokeTargetId(item.id)}
                        style={{ minHeight: 38, padding: '0 16px', fontSize: '0.8rem' }}
                      >
                        {item.gender === 'men' ? 'Bandhgala' : 'Tissue Saree'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bespoke-card">
                  <div className="bespoke-preview">
                    <img src={bespokeTarget?.images?.[0]} alt={bespokeTarget?.name} />
                    {bespokeCfg.monogramEnabled && bespokeCfg.monogramText && (
                      <div className="monogram-live-badge">
                        <Sparkles size={12} style={{ display: 'inline', marginRight: 6 }} />
                        {bespokeCfg.monogramText}
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="heritage-badge" style={{ marginBottom: 10 }}>{ht.bespokeBadge}</span>
                    <h3 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)', marginBottom: 6 }}>
                      {bespokeTarget?.name}
                    </h3>
                    <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', marginBottom: 22 }}>
                      Every customized piece is individually cut by our master tailors and dispatched in 4–6 working days.
                    </p>

                    <CustomizationControls value={bespokeCfg} onChange={setBespokeCfg} />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, paddingTop: 20, borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: 14 }}>
                      <div>
                        <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', display: 'block' }}>
                          Estimated Bespoke Total
                        </span>
                        <strong style={{ fontSize: '1.5rem', color: 'var(--primary-dark)' }}>
                          {formatINR((bespokeTarget?.price || 0) + bespokeExtra)}
                        </strong>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-lg"
                        onClick={() => addToCart(bespokeTarget, { size: 'M', custom: bespokeCfg })}
                      >
                        <Scissors size={16} /> {ht.bespokeCta}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <WaveDivider topColor="var(--sand-divider)" bottomColor="var(--bg-cream)" variant={3} />
          </React.Fragment>
        );

      case 'heritage':
        return (
          <section key="heritage" style={{ padding: 'clamp(44px, 6vw, 76px) 0' }}>
            <div className="container reveal visible">
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(290px, 100%), 1fr))',
                  gap: 'clamp(24px, 4vw, 52px)',
                  alignItems: 'center',
                  background: 'var(--surface-pure)',
                  borderRadius: 'var(--radius-xl)',
                  padding: 'clamp(22px, 3.6vw, 44px)',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', aspectRatio: '4/3' }}>
                  <img src={ht.heritageImage || './images/about-heritage.jpg'} alt={ht.heritageHeading} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <span className="eyebrow">{ht.heritageEyebrow}</span>
                  <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.7rem)', margin: '10px 0 14px' }}>
                    {ht.heritageHeading}
                  </h2>
                  <p style={{ color: 'var(--ink-secondary)', fontSize: '0.96rem', lineHeight: 1.72, marginBottom: 22 }}>
                    {ht.heritageCopy}
                  </p>
                  <Link to="/about" className="btn btn-primary">
                    {ht.heritageCta} <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );

      case 'trust':
        return <TrustStrip key="trust" />;

      default:
        return null;
    }
  };

  return (
    <div className="page-enter">
      {sectionOrder.map((sec) => renderSection(sec.id))}

      {/* Floating bottom-left "Shop the Look" compact pill & expandable card */}
      {stlVisible && featuredBandhgala && featuredSaree && (
        stlExpanded ? (
          <aside className="floating-stl-card" aria-label="Shop the complete look">
            <button type="button" className="floating-stl-close" onClick={() => setStlExpanded(false)} aria-label="Collapse Shop the Look">
              <X size={14} />
            </button>
            <img src={ht.heroImage || './images/hero-editorial.jpg'} alt="Royal Duo Lookbook" className="floating-stl-thumb" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--logo-red)' }}>
                {ht.shopTheLookEyebrow}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 600, lineHeight: 1.2, margin: '2px 0' }}>
                {ht.shopTheLookTitle}
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: 6 }}>
                {formatINR(featuredBandhgala.price + featuredSaree.price)}
              </div>
              <button type="button" className="btn btn-primary btn-sm" style={{ minHeight: 30, padding: '0 12px', fontSize: '0.72rem' }} onClick={handleShopFullLook}>
                {ht.shopTheLookCta}
              </button>
            </div>
          </aside>
        ) : (
          <button
            type="button"
            className="floating-stl-pill"
            onClick={() => setStlExpanded(true)}
            aria-label="Open Shop the Look"
          >
            <img src={ht.heroImage || './images/hero-editorial.jpg'} alt="" />
            <span>
              <strong>{ht.shopTheLookEyebrow}</strong> • {formatINR(featuredBandhgala.price + featuredSaree.price)}
            </span>
          </button>
        )
      )}
    </div>
  );
};

export default HomePage;
