import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import WaveDivider from '../components/WaveDivider';
import { TrustStrip } from '../components/GlobalChrome';

const SECTIONS = [
  {
    id: 'terms',
    title: 'Terms & Conditions',
    updated: 'December 2026',
    blocks: [
      { h: '1. Acceptance of Terms', p: 'Welcome to Vishal Rajasthan Emporium ("we", "our", "the House"). By accessing our storefront, placing an order, or utilizing the Bespoke Lab customization tool, you agree to be bound by these terms, our privacy commitments, and applicable Indian e-commerce laws.' },
      { h: '2. Product Authenticity & Artisanal Variation', p: 'Our Chanderi silks, Sanganeri block prints, and natural madder-dyed textiles are hand-finished by Rajasthani artisans. Subtle variations in dye shade, weave slub, or zari placement are natural hallmarks of authentic craftsmanship rather than manufacturing defects.' },
      { h: '3. Pricing & Payments (INR)', p: 'All prices displayed on the storefront are listed in Indian Rupees (₹) inclusive of GST. We accept UPI, major credit and debit cards, Net Banking, and Cash on Delivery (COD) across eligible Indian PIN codes.' },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    updated: 'December 2026',
    blocks: [
      { h: 'Data We Collect', p: 'We collect only the contact details, shipping address, payment reference status, and optional custom tailoring measurements required to fulfill your orders and deliver personalised fit assistance.' },
      { h: 'How Your Information Is Used', p: 'Your data is strictly used for order dispatch, doorstep size exchanges, bespoke atelier communication, and optional festive collection updates. We never sell or lease patron details to third-party advertisers.' },
      { h: 'Data Protection & Rights', p: 'You may request access to, correction of, or deletion of your stored patron profile at any time by writing to care@vishalrajasthan.in.' },
    ],
  },
  {
    id: 'shipping',
    title: 'Shipping & Delivery Policy',
    updated: 'December 2026',
    blocks: [
      { h: 'Dispatch Timelines', p: 'Ready-to-wear garments ship from our Jaipur warehouse within 24–48 business hours. Customized or monogrammed Bespoke Lab garments require 4–6 business days for hand tailoring and quality inspection.' },
      { h: 'Shipping Charges Across India', p: 'Complimentary insured shipping is automatically applied on all orders of ₹2,999 or above. Orders below ₹2,999 carry a flat ₹199 standard courier charge.' },
      { h: 'Delivery Partners & Tracking', p: 'We ship pan-India via BlueDart, Delhivery Air, and India Post Speed for remote heritage towns. Live tracking updates are dispatched via SMS and WhatsApp.' },
    ],
  },
  {
    id: 'returns',
    title: '7-Day Return & Size Exchange Policy',
    updated: 'December 2026',
    blocks: [
      { h: 'Free 7-Day Size Exchanges', p: 'Need a different silhouette or fit? Initiate a complimentary doorstep size exchange within 7 calendar days of delivery for all unworn, unwashed ready-to-wear items with original tags intact.' },
      { h: 'Eligibility & Inspection', p: 'Returned garments must be folded inside their original breathable muslin pouch without perfume marks, alteration pins, or detached price tags. Once inspected at our Jaipur atelier, replacements ship within 48 hours or refunds process within 5–7 business days.' },
    ],
  },
  {
    id: 'custom',
    title: 'Custom / Monogrammed Item Disclaimer',
    updated: 'December 2026',
    blocks: [
      { h: 'Made-to-Order Policy', p: 'Garments customized through the Bespoke Lab — including personalized zari monogram initials, custom sleeve/hem adjustments (-2cm / +2cm), or bespoke tailored fits — are crafted uniquely for your order and cannot be returned for refund.' },
      { h: 'Complimentary Re-Alteration Support', p: 'If your customized piece needs a minor fit tweak after arrival, our Jaipur concierge happily coordinates a complimentary alteration service or advises on local tailoring reimbursement.' },
    ],
  },
  {
    id: 'cookies',
    title: 'Cookie Policy',
    updated: 'December 2026',
    blocks: [
      { h: 'Essential Local Storage & Cookies', p: 'Our storefront uses essential cookies and browser storage to preserve your shopping bag, saved wishlist, promo codes, theme preferences, and seamless multi-page browsing experience.' },
      { h: 'Managing Preferences', p: 'You may clear browser storage or disable non-essential cookies via your browser settings at any time; note that clearing storage may empty your current demo bag and saved custom preferences.' },
    ],
  },
];

export const LegalPage = () => {
  const { siteConfig } = useStore();
  const [searchParams] = useSearchParams();
  const initial = searchParams.get('tab');
  const [activeId, setActiveId] = useState(
    SECTIONS.some((s) => s.id === initial) ? initial : 'terms'
  );

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && SECTIONS.some((s) => s.id === t)) setActiveId(t);
  }, [searchParams]);

  const current = SECTIONS.find((s) => s.id === activeId) || SECTIONS[0];
  const st = siteConfig.store;

  return (
    <div className="page-enter">
      <section className="collection-hero" style={{ paddingBottom: 38 }}>
        <div className="container">
          <span className="eyebrow eyebrow-light">Transparency & Care</span>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.4rem)', color: 'var(--ink-on-dark)', margin: '10px 0 10px' }}>
            Legal, Terms & Policies
          </h1>
          <p style={{ color: 'var(--ink-on-dark-muted)', maxWidth: 560 }}>
            Clear, plain-language policies for {st.fullName} covering shipping across India, 7-day easy exchanges, bespoke tailoring guidelines, and patron privacy.
          </p>
        </div>
      </section>

      <WaveDivider topColor="var(--primary-dark)" bottomColor="var(--bg-cream)" variant={2} />

      <section style={{ padding: 'clamp(32px, 5vw, 64px) 0' }}>
        <div className="container">
          <div className="legal-layout">
            <nav className="legal-toc" aria-label="Legal sections">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`legal-toc-btn ${activeId === s.id ? 'active' : ''}`}
                  onClick={() => setActiveId(s.id)}
                >
                  {s.title}
                </button>
              ))}
            </nav>

            <article className="legal-doc-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingBottom: 18, borderBottom: '1px solid var(--border-subtle)' }}>
                <div>
                  <span className="eyebrow">{st.fullName}</span>
                  <h2 style={{ fontSize: 'clamp(1.7rem, 2.8vw, 2.3rem)', marginTop: 6 }}>{current.title}</h2>
                </div>
                <span className="gsm-badge">Updated {current.updated}</span>
              </div>

              {current.blocks.map((b) => (
                <div key={b.h}>
                  <h3>{b.h}</h3>
                  <p>{b.p}</p>
                </div>
              ))}

              <div style={{ marginTop: 28, padding: 18, borderRadius: 18, background: 'var(--bg-cream)', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                Have a specific question about an order or policy? Reach {st.fullName} at <strong>{st.email}</strong> or <strong>{st.phone}</strong> — {st.streetAddress}, {st.city}, {st.state} {st.pinCode}.
              </div>
            </article>
          </div>
        </div>
      </section>

      <TrustStrip />
    </div>
  );
};

export default LegalPage;
