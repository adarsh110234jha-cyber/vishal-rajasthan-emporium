import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Leaf, Award, Scissors, ArrowRight, MapPin, Phone, Clock, Compass, Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import WaveDivider from '../components/WaveDivider';
import CamelEmblem from '../components/CamelEmblem';
import { TrustStrip } from '../components/GlobalChrome';

export const AboutPage = () => {
  const { siteConfig } = useStore();
  const ab = siteConfig.about;
  const st = siteConfig.store;
  const highlightIcons = [Award, Leaf, Scissors, Sparkles];

  return (
    <div className="page-enter">
      {/* Banner */}
      <section className="collection-hero">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 36, alignItems: 'center' }}>
            <div>
              <span className="eyebrow eyebrow-light">{ab.bannerEyebrow}</span>
              <h1 style={{ fontSize: 'clamp(2.3rem, 4.4vw, 3.8rem)', color: 'var(--ink-on-dark)', margin: '12px 0 16px' }}>
                {ab.bannerTitle}
              </h1>
              <p style={{ color: 'var(--ink-on-dark-muted)', fontSize: '1.02rem', lineHeight: 1.72, maxWidth: 520 }}>
                {ab.bannerSubtitle}
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: 260,
                  height: 260,
                  borderRadius: '50%',
                  background: 'rgba(243,236,226,0.08)',
                  border: '2px solid rgba(231,216,195,0.32)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 30,
                  boxShadow: 'var(--shadow-lg)',
                }}
              >
                <CamelEmblem variant="cream" size={160} />
                <span style={{ fontSize: '0.68rem', letterSpacing: '0.24em', color: 'var(--sand-divider)', marginTop: 14, textTransform: 'uppercase' }}>
                  {st.city} Heritage
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider topColor="var(--primary-dark)" bottomColor="var(--bg-cream)" variant={1} />

      {/* Brand Heritage Split */}
      {ab.heritageVisible !== false && (
        <section style={{ padding: 'clamp(44px, 6vw, 76px) 0' }}>
          <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 'clamp(24px, 4vw, 56px)', alignItems: 'center' }}>
              <div style={{ borderRadius: '200px 200px 36px 36px', overflow: 'hidden', border: '6px solid var(--sand-divider)', boxShadow: 'var(--shadow-md)', aspectRatio: '4/3' }}>
                <img src={ab.heritageImage || './images/about-heritage.jpg'} alt={ab.heritageHeading} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <span className="eyebrow">{ab.heritageEyebrow}</span>
                <h2 className="section-title" style={{ marginBottom: 14 }}>{ab.heritageHeading}</h2>
                {(ab.heritageParagraphs || []).map((para, i) => (
                  <p key={i} style={{ color: 'var(--ink-secondary)', lineHeight: 1.72, marginBottom: 14 }}>
                    {para}
                  </p>
                ))}
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
                  <Link to="/menswear" className="btn btn-primary">Explore Menswear <ArrowRight size={15} /></Link>
                  <Link to="/womenswear" className="btn btn-outline">Explore Womenswear</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Owner / Founder Note */}
      {ab.founderVisible !== false && (
        <section style={{ padding: '0 0 clamp(44px, 6vw, 72px)' }}>
          <div className="container">
            <div
              style={{
                background: 'var(--surface-pure)',
                borderRadius: 'var(--radius-xl)',
                padding: 'clamp(24px, 4vw, 48px)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-sm)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 'clamp(24px, 4vw, 48px)',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div style={{ width: 'min(320px, 100%)', aspectRatio: '3/4', borderRadius: '180px 180px 28px 28px', overflow: 'hidden', border: '5px solid var(--sand-divider)' }}>
                  <img src={ab.founderPhoto || './images/men-bandhgala-wine.jpg'} alt={ab.founderName} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }} />
                </div>
              </div>
              <div>
                <span className="eyebrow">Founder’s Note</span>
                <blockquote style={{ fontFamily: 'var(--font-editorial)', fontStyle: 'italic', fontSize: 'clamp(1.4rem, 2.6vw, 2.05rem)', lineHeight: 1.38, color: 'var(--primary-dark)', margin: '14px 0 18px' }}>
                  “{ab.founderQuote}”
                </blockquote>
                <div style={{ fontWeight: 700, fontSize: '1.02rem', color: 'var(--ink-primary)' }}>{ab.founderName}</div>
                <div style={{ fontSize: '0.84rem', color: 'var(--primary-accent)' }}>{ab.founderRole} • {st.fullName}</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Mission & Vision Cards */}
      {ab.missionVisible !== false && (
        <section style={{ padding: '0 0 clamp(44px, 6vw, 72px)' }}>
          <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 22 }}>
              <div className="admin-card" style={{ borderRadius: 'var(--radius-xl)', padding: 'clamp(24px,3vw,36px)', background: 'var(--primary-dark)', color: 'var(--ink-on-dark)' }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'rgba(231,216,195,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                  <Compass size={22} color="var(--sand-divider)" />
                </div>
                <h3 style={{ color: 'var(--sand-divider)', fontSize: '1.5rem', marginBottom: 10 }}>{ab.missionTitle}</h3>
                <p style={{ color: 'var(--ink-on-dark-muted)', lineHeight: 1.72, fontSize: '0.94rem' }}>{ab.missionText}</p>
              </div>
              <div className="admin-card" style={{ borderRadius: 'var(--radius-xl)', padding: 'clamp(24px,3vw,36px)', background: 'var(--sand-divider)' }}>
                <div className="trust-icon-circle" style={{ marginBottom: 14 }}>
                  <Eye size={22} />
                </div>
                <h3 style={{ color: 'var(--primary-dark)', fontSize: '1.5rem', marginBottom: 10 }}>{ab.visionTitle}</h3>
                <p style={{ color: 'var(--ink-secondary)', lineHeight: 1.72, fontSize: '0.94rem' }}>{ab.visionText}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Fabric & Craftsmanship Standards */}
      {ab.highlightsVisible !== false && (
        <section style={{ padding: 'clamp(44px, 6vw, 72px) 0', background: 'var(--sand-divider)' }}>
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Our Commitments</span>
                <h2 className="section-title">{ab.highlightsHeading}</h2>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
              {(ab.highlights || []).map((hl, idx) => {
                const Icon = highlightIcons[idx % highlightIcons.length];
                return (
                  <div key={hl.id || hl.title} className="admin-card" style={{ borderRadius: 'var(--radius-lg)' }}>
                    <div className="trust-icon-circle" style={{ marginBottom: 14 }}>
                      <Icon size={20} />
                    </div>
                    <h3 style={{ fontSize: '1.18rem', marginBottom: 8 }}>{hl.title}</h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', lineHeight: 1.65 }}>{hl.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <WaveDivider topColor="var(--sand-divider)" bottomColor="var(--bg-cream)" variant={2} />

      {/* Visual Timeline */}
      {ab.timelineVisible !== false && (
        <section style={{ padding: 'clamp(44px, 6vw, 72px) 0' }}>
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">From Loom to Wardrobe</span>
                <h2 className="section-title">{ab.timelineHeading}</h2>
              </div>
            </div>
            <div className="timeline-grid">
              {(ab.timeline || []).map((item) => (
                <div key={item.id || item.step} className="timeline-step">
                  <div className="timeline-num" style={{ fontSize: '1.35rem' }}>{item.step}</div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: 8 }}>{item.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', lineHeight: 1.65 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Custom Builder Text + Image Blocks */}
      {(ab.customBlocks || []).filter((b) => b.visible !== false).map((blk, i) => (
        <section key={blk.id} style={{ padding: '0 0 clamp(36px, 5vw, 60px)' }}>
          <div className="container">
            <div
              className="admin-card"
              style={{
                borderRadius: 'var(--radius-xl)',
                padding: 'clamp(22px, 3.6vw, 42px)',
                display: 'grid',
                gridTemplateColumns: blk.image ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr',
                gap: 32,
                alignItems: 'center',
              }}
            >
              {blk.image && i % 2 === 0 && (
                <img src={blk.image} alt={blk.title} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 24 }} />
              )}
              <div>
                <span className="eyebrow">Spotlight</span>
                <h2 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)', margin: '8px 0 12px' }}>{blk.title}</h2>
                <p style={{ color: 'var(--ink-secondary)', lineHeight: 1.72, fontSize: '0.96rem' }}>{blk.body}</p>
              </div>
              {blk.image && i % 2 === 1 && (
                <img src={blk.image} alt={blk.title} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 24 }} />
              )}
            </div>
          </div>
        </section>
      ))}

      {/* Store Gallery */}
      {ab.galleryVisible !== false && (ab.gallery || []).length > 0 && (
        <section style={{ padding: '0 0 clamp(44px, 6vw, 72px)' }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: 24 }}>
              <div>
                <span className="eyebrow">Atelier Gallery</span>
                <h2 className="section-title">{ab.galleryHeading}</h2>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
              {ab.gallery.map((g) => (
                <figure key={g.id || g.image} style={{ background: 'var(--surface-pure)', borderRadius: 24, overflow: 'hidden', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-xs)' }}>
                  <img src={g.image} alt={g.caption} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />
                  <figcaption style={{ padding: '12px 16px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                    {g.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Flagship Location & Contact Card (Synced with Store Manager) */}
      <section style={{ padding: '0 0 clamp(48px, 6vw, 80px)' }}>
        <div className="container">
          <div
            className="admin-card"
            style={{
              borderRadius: 'var(--radius-xl)',
              padding: 'clamp(22px, 3.6vw, 38px)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 28,
              alignItems: 'center',
            }}
          >
            <div>
              <span className="eyebrow">Visit Our Flagship</span>
              <h2 style={{ fontSize: 'clamp(1.7rem, 2.8vw, 2.3rem)', margin: '8px 0 14px' }}>{st.fullName}</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>
                <div style={{ display: 'flex', gap: 10 }}><MapPin size={17} color="var(--primary-dark)" style={{ flexShrink: 0, marginTop: 3 }} /> <span>{st.streetAddress}, {st.city}, {st.state} {st.pinCode}, {st.country}</span></div>
                <div style={{ display: 'flex', gap: 10 }}><Phone size={17} color="var(--primary-dark)" style={{ flexShrink: 0 }} /> <span>{st.phone} • {st.email}</span></div>
                <div style={{ display: 'flex', gap: 10 }}><Clock size={17} color="var(--primary-dark)" style={{ flexShrink: 0, marginTop: 3 }} /> <span>{st.businessHours}</span></div>
              </div>
              {st.mapsUrl && (
                <a href={st.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ marginTop: 18 }}>
                  Get Directions <ArrowRight size={15} />
                </a>
              )}
            </div>
            {st.mapsEmbedUrl && (
              <div style={{ borderRadius: 24, overflow: 'hidden', border: '1px solid var(--border-subtle)', height: 260 }}>
                <iframe
                  title={`${st.fullName} Location Map`}
                  src={st.mapsEmbedUrl}
                  style={{ width: '100%', height: '100%', border: 0 }}
                  loading="lazy"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <TrustStrip />
    </div>
  );
};

export default AboutPage;
