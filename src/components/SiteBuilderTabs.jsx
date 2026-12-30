import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUp, ArrowDown, Eye, EyeOff, Plus, Trash2, Save, RotateCcw,
  Download, Upload, Image as ImageIcon, CheckCircle2, Palette, Sparkles
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

// Shared helper to read an uploaded local image file as a base64 Data URL
const useFileToDataUrl = () => {
  return (file, onLoad) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onLoad(reader.result);
    };
    reader.readAsDataURL(file);
  };
};

// Reusable array move helper
const moveItem = (arr, index, dir) => {
  const next = [...arr];
  const target = index + dir;
  if (target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};

// Reusable labeled input / textarea
const Field = ({ label, value, onChange, placeholder, type = 'text', rows }) => (
  <div>
    <label className="field-label">{label}</label>
    {rows ? (
      <textarea
        className="input-rounded"
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <input
        className="input-pill"
        type={type}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
  </div>
);

const ImageField = ({ label, value, onChange, compact = false }) => {
  const readImg = useFileToDataUrl();
  return (
    <div>
      {label && <label className="field-label">{label}</label>}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {value && (
          <img
            src={value}
            alt=""
            style={{
              width: compact ? 38 : 48,
              height: compact ? 38 : 48,
              borderRadius: 10,
              objectFit: 'cover',
              border: '1px solid var(--border-subtle)',
              flexShrink: 0,
            }}
          />
        )}
        <input
          className="input-pill"
          style={{ flex: 1, minHeight: compact ? 38 : 44, fontSize: '0.82rem' }}
          value={value ?? ''}
          placeholder="./images/... or https://..."
          onChange={(e) => onChange(e.target.value)}
        />
        <label
          className="btn btn-outline btn-sm"
          style={{ cursor: 'pointer', minHeight: compact ? 38 : 44, padding: '0 12px', flexShrink: 0 }}
          title="Upload image from device"
        >
          <ImageIcon size={14} /> Upload
          <input
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => readImg(e.target.files?.[0], onChange)}
          />
        </label>
      </div>
    </div>
  );
};

// ── F. SAVE & PUBLISH + LIVE PREVIEW + JSON BACKUP BAR ──────────────────────
export const BuilderTopBar = () => {
  const {
    hasUnpublishedChanges, previewMode, setPreviewMode,
    publishSiteConfig, discardDraftConfig,
    exportSiteConfigJson, importSiteConfigJson,
  } = useStore();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  return (
    <div
      className="admin-card"
      style={{
        marginBottom: 20,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        padding: '14px 18px',
        background: hasUnpublishedChanges ? 'var(--sand-divider)' : 'var(--surface-pure)',
        border: hasUnpublishedChanges ? '1.5px solid var(--primary-dark)' : '1px solid var(--border-subtle)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span
          className={`status-pill ${hasUnpublishedChanges ? 'status-tailoring' : 'status-delivered'}`}
        >
          {hasUnpublishedChanges ? 'Unsaved Draft Changes' : 'All Changes Published Live'}
        </span>
        <button
          type="button"
          className={`btn btn-sm ${previewMode ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => {
            const next = !previewMode;
            setPreviewMode(next);
            if (next) navigate('/');
          }}
        >
          <Eye size={14} /> {previewMode ? 'Previewing Draft' : 'Preview Changes on Storefront'}
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={exportSiteConfigJson}>
          <Download size={14} /> Export JSON
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
          <Upload size={14} /> Import JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () => importSiteConfigJson(String(r.result));
            r.readAsText(f);
            e.target.value = '';
          }}
        />
        {hasUnpublishedChanges && (
          <button type="button" className="btn btn-outline btn-sm" onClick={discardDraftConfig}>
            <RotateCcw size={14} /> Discard
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={publishSiteConfig}
        >
          <Save size={14} /> Save & Publish
        </button>
      </div>
    </div>
  );
};

// ── A. STORE LOCATION, ADDRESS & CONTACT MANAGER ────────────────────────────
export const StoreInfoTab = () => {
  const { draftConfig, updateDraftConfig } = useStore();
  const s = draftConfig.store;
  const setStore = (patch) => updateDraftConfig((prev) => ({ ...prev, store: { ...prev.store, ...patch } }));
  const setSocial = (key, val) =>
    updateDraftConfig((prev) => ({
      ...prev,
      store: { ...prev.store, socials: { ...prev.store.socials, [key]: val } },
    }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="admin-card">
        <span className="eyebrow">Section A • Global Identity</span>
        <h2 style={{ fontSize: '1.75rem', margin: '6px 0 16px' }}>Store Name, Location & Contact</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <Field label="Header Wordmark Line 1" value={s.name} onChange={(v) => setStore({ name: v })} />
          <Field label="Header Wordmark Line 2" value={s.subName} onChange={(v) => setStore({ subName: v })} />
          <Field label="Full Store Name" value={s.fullName} onChange={(v) => setStore({ fullName: v })} />
          <Field label="Brand Tagline" value={s.tagline} onChange={(v) => setStore({ tagline: v })} />
        </div>
        <div style={{ marginTop: 14 }}>
          <Field label="Footer Brand Description" value={s.description} rows={2} onChange={(v) => setStore({ description: v })} />
        </div>
      </div>

      <div className="admin-card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Street Address & Maps</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
          <Field label="Full Street Address" value={s.streetAddress} onChange={(v) => setStore({ streetAddress: v })} />
          <Field label="City" value={s.city} onChange={(v) => setStore({ city: v })} />
          <Field label="State" value={s.state} onChange={(v) => setStore({ state: v })} />
          <Field label="PIN Code" value={s.pinCode} onChange={(v) => setStore({ pinCode: v })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginTop: 14 }}>
          <Field label="Google Maps Location Link" value={s.mapsUrl} onChange={(v) => setStore({ mapsUrl: v })} />
          <Field label="Map Embed Iframe URL (About Page)" value={s.mapsEmbedUrl} onChange={(v) => setStore({ mapsEmbedUrl: v })} />
        </div>
      </div>

      <div className="admin-card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Phone, WhatsApp Concierge & Hours</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
          <Field label="Phone Number" value={s.phone} onChange={(v) => setStore({ phone: v })} />
          <Field label="WhatsApp Number (digits w/ country code)" value={s.whatsappNumber} onChange={(v) => setStore({ whatsappNumber: v })} placeholder="919829000142" />
          <Field label="Floating Concierge Label" value={s.conciergeLabel} onChange={(v) => setStore({ conciergeLabel: v })} />
          <Field label="Support Email" value={s.email} onChange={(v) => setStore({ email: v })} />
        </div>
        <div style={{ marginTop: 14 }}>
          <Field label="Business Hours" value={s.businessHours} onChange={(v) => setStore({ businessHours: v })} />
        </div>
      </div>

      <div className="admin-card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Social Media Links</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <Field label="Instagram URL" value={s.socials?.instagram} onChange={(v) => setSocial('instagram', v)} />
          <Field label="Facebook URL" value={s.socials?.facebook} onChange={(v) => setSocial('facebook', v)} />
          <Field label="YouTube URL" value={s.socials?.youtube} onChange={(v) => setSocial('youtube', v)} />
        </div>
      </div>
    </div>
  );
};

// ── B. CATEGORY & NAVIGATION MENU MANAGER ───────────────────────────────────
export const NavCategoriesTab = () => {
  const { draftConfig, updateDraftConfig } = useStore();
  const [catGroup, setCatGroup] = useState('men');
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newShapeLabel, setNewShapeLabel] = useState('');
  const [newShapeSub, setNewShapeSub] = useState('');

  const updateNav = (idx, patch) =>
    updateDraftConfig((prev) => ({
      ...prev,
      navigation: prev.navigation.map((n, i) => (i === idx ? { ...n, ...patch } : n)),
    }));

  const updateShape = (idx, patch) =>
    updateDraftConfig((prev) => ({
      ...prev,
      curatedShapes: prev.curatedShapes.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));

  const updateCat = (idx, patch) =>
    updateDraftConfig((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [catGroup]: prev.categories[catGroup].map((c, i) => (i === idx ? { ...c, ...patch } : c)),
      },
    }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Main Nav Tabs */}
      <div className="admin-card">
        <span className="eyebrow">Section B • Menus & Pills</span>
        <h2 style={{ fontSize: '1.7rem', margin: '6px 0 14px' }}>Main Header Navigation Tabs</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {draftConfig.navigation.map((nav, idx) => (
            <div key={nav.id} style={{ display: 'grid', gridTemplateColumns: '1fr 140px auto', gap: 10, alignItems: 'center', padding: 10, borderRadius: 16, background: 'var(--bg-cream)' }}>
              <input className="input-pill" style={{ minHeight: 38 }} value={nav.label} onChange={(e) => updateNav(idx, { label: e.target.value })} />
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>Route: <code>{nav.to}</code></span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateDraftConfig((p) => ({ ...p, navigation: moveItem(p.navigation, idx, -1) }))}><ArrowUp size={14} /></button>
                <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateDraftConfig((p) => ({ ...p, navigation: moveItem(p.navigation, idx, 1) }))}><ArrowDown size={14} /></button>
                <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateNav(idx, { visible: nav.visible === false ? true : false })} title="Show / Hide">
                  {nav.visible === false ? <EyeOff size={15} color="var(--logo-red)" /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Curated Shapes Pill Strip (with Thumbnail Image Upload) */}
      <div className="admin-card">
        <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Home “Explore Curated Shapes” Pills</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {draftConfig.curatedShapes.map((sh, idx) => (
            <div key={sh.id} style={{ padding: 14, borderRadius: 18, background: 'var(--bg-cream)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, alignItems: 'center' }}>
                <input className="input-pill" style={{ minHeight: 38 }} value={sh.label} onChange={(e) => updateShape(idx, { label: e.target.value })} placeholder="Pill Title" />
                <input className="input-pill" style={{ minHeight: 38 }} value={sh.subtitle} onChange={(e) => updateShape(idx, { subtitle: e.target.value })} placeholder="Subtitle" />
                <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                  <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateDraftConfig((p) => ({ ...p, curatedShapes: moveItem(p.curatedShapes, idx, -1) }))}><ArrowUp size={14} /></button>
                  <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateDraftConfig((p) => ({ ...p, curatedShapes: moveItem(p.curatedShapes, idx, 1) }))}><ArrowDown size={14} /></button>
                  <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateShape(idx, { visible: sh.visible === false ? true : false })}>
                    {sh.visible === false ? <EyeOff size={14} color="var(--logo-red)" /> : <Eye size={14} />}
                  </button>
                  <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateDraftConfig((p) => ({ ...p, curatedShapes: p.curatedShapes.filter((_, i) => i !== idx) }))}>
                    <Trash2 size={14} color="var(--danger-crimson)" />
                  </button>
                </div>
              </div>
              <ImageField value={sh.image} compact onChange={(v) => updateShape(idx, { image: v })} />
            </div>
          ))}
        </div>

        <form
          style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!newShapeLabel.trim()) return;
            updateDraftConfig((p) => ({
              ...p,
              curatedShapes: [
                ...p.curatedShapes,
                {
                  id: `sh-${Date.now()}`,
                  label: newShapeLabel.trim(),
                  subtitle: newShapeSub.trim() || 'Curated Edit',
                  image: './images/men-kurta-wine.jpg',
                  route: '/menswear',
                  visible: true,
                },
              ],
            }));
            setNewShapeLabel('');
            setNewShapeSub('');
          }}
        >
          <input className="input-pill" style={{ width: 190, minHeight: 38 }} placeholder="New shape name" value={newShapeLabel} onChange={(e) => setNewShapeLabel(e.target.value)} />
          <input className="input-pill" style={{ width: 190, minHeight: 38 }} placeholder="Short subtitle" value={newShapeSub} onChange={(e) => setNewShapeSub(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm"><Plus size={14} /> Add Shape Pill</button>
        </form>
      </div>

      {/* Collection Sub-Categories */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <h3 style={{ fontSize: '1.25rem' }}>Sub-Category Pills</h3>
          <div className="kids-tabs">
            {[['men', 'Menswear'], ['women', 'Womenswear'], ['kids', 'Kids']].map(([k, lbl]) => (
              <button key={k} type="button" className={`kids-tab-btn ${catGroup === k ? 'active' : ''}`} style={{ minHeight: 34, padding: '0 14px', fontSize: '0.8rem' }} onClick={() => setCatGroup(k)}>
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(draftConfig.categories[catGroup] || []).map((c, idx) => (
            <div key={c.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: 8, borderRadius: 14, background: 'var(--bg-cream)' }}>
              <input className="input-pill" style={{ flex: 1, minHeight: 36, fontSize: '0.85rem' }} value={c.label} onChange={(e) => updateCat(idx, { label: e.target.value })} />
              <button type="button" className="btn-icon" style={{ width: 32, height: 32 }} onClick={() => updateDraftConfig((p) => ({ ...p, categories: { ...p.categories, [catGroup]: moveItem(p.categories[catGroup], idx, -1) } }))}><ArrowUp size={13} /></button>
              <button type="button" className="btn-icon" style={{ width: 32, height: 32 }} onClick={() => updateDraftConfig((p) => ({ ...p, categories: { ...p.categories, [catGroup]: moveItem(p.categories[catGroup], idx, 1) } }))}><ArrowDown size={13} /></button>
              <button type="button" className="btn-icon" style={{ width: 32, height: 32 }} onClick={() => updateCat(idx, { visible: c.visible === false ? true : false })}>
                {c.visible === false ? <EyeOff size={14} color="var(--logo-red)" /> : <Eye size={14} />}
              </button>
              {c.value !== 'All' && (
                <button type="button" className="btn-icon" style={{ width: 32, height: 32 }} onClick={() => updateDraftConfig((p) => ({ ...p, categories: { ...p.categories, [catGroup]: p.categories[catGroup].filter((_, i) => i !== idx) } }))}>
                  <Trash2 size={14} color="var(--danger-crimson)" />
                </button>
              )}
            </div>
          ))}
        </div>

        <form
          style={{ display: 'flex', gap: 8, marginTop: 12 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCatLabel.trim()) return;
            const lbl = newCatLabel.trim();
            updateDraftConfig((p) => ({
              ...p,
              categories: {
                ...p.categories,
                [catGroup]: [...p.categories[catGroup], { id: `cat-${Date.now()}`, label: lbl, value: lbl, visible: true }],
              },
            }));
            setNewCatLabel('');
          }}
        >
          <input className="input-pill" style={{ maxWidth: 260, minHeight: 38 }} placeholder={`Add ${catGroup} sub-category…`} value={newCatLabel} onChange={(e) => setNewCatLabel(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm"><Plus size={14} /> Add</button>
        </form>
      </div>
    </div>
  );
};

// ── C. FRONTSTORE TEXT & SECTION EDITOR ─────────────────────────────────────
export const FrontstoreEditorTab = () => {
  const { draftConfig, updateDraftConfig } = useStore();
  const ht = draftConfig.homeText;
  const ct = draftConfig.collectionText;
  const setHome = (patch) => updateDraftConfig((p) => ({ ...p, homeText: { ...p.homeText, ...patch } }));
  const setCol = (patch) => updateDraftConfig((p) => ({ ...p, collectionText: { ...p.collectionText, ...patch } }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Home Section Order & Toggle */}
      <div className="admin-card">
        <span className="eyebrow">Section C • Layout Builder</span>
        <h2 style={{ fontSize: '1.7rem', margin: '6px 0 12px' }}>Home Page Sections (Toggle & Reorder)</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {draftConfig.homeSectionOrder.map((sec, idx) => (
            <div key={sec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 16, background: 'var(--bg-cream)' }}>
              <span style={{ fontWeight: 600, fontSize: '0.9rem', opacity: sec.visible === false ? 0.45 : 1 }}>
                {idx + 1}. {sec.label}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateDraftConfig((p) => ({ ...p, homeSectionOrder: moveItem(p.homeSectionOrder, idx, -1) }))}><ArrowUp size={14} /></button>
                <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => updateDraftConfig((p) => ({ ...p, homeSectionOrder: moveItem(p.homeSectionOrder, idx, 1) }))}><ArrowDown size={14} /></button>
                <button
                  type="button"
                  className={`status-pill ${sec.visible === false ? 'status-pending' : 'status-delivered'}`}
                  onClick={() => updateDraftConfig((p) => ({ ...p, homeSectionOrder: p.homeSectionOrder.map((x, i) => (i === idx ? { ...x, visible: x.visible === false ? true : false } : x)) }))}
                >
                  {sec.visible === false ? 'Hidden' : 'Visible'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Announcement & Hero */}
      <div className="admin-card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Announcement Bar & Hero Section</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 12, marginBottom: 14 }}>
          <Field label="Announcement Text" value={draftConfig.announcement.text} onChange={(v) => updateDraftConfig((p) => ({ ...p, announcement: { ...p.announcement, text: v } }))} />
          <Field label="Promo Code Pill" value={draftConfig.announcement.code} onChange={(v) => updateDraftConfig((p) => ({ ...p, announcement: { ...p.announcement, code: v.toUpperCase() } }))} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Field label="Hero Badge" value={ht.heroBadge} onChange={(v) => setHome({ heroBadge: v })} />
          <Field label="Headline Prefix" value={ht.heroHeadlinePrefix} onChange={(v) => setHome({ heroHeadlinePrefix: v })} />
          <Field label="Headline Italic Word" value={ht.heroHeadlineItalic} onChange={(v) => setHome({ heroHeadlineItalic: v })} />
          <Field label="Headline Suffix" value={ht.heroHeadlineSuffix} onChange={(v) => setHome({ heroHeadlineSuffix: v })} />
        </div>
        <div style={{ marginTop: 12 }}>
          <Field label="Hero Subheadline" value={ht.heroSubheadline} rows={2} onChange={(v) => setHome({ heroSubheadline: v })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 12 }}>
          <Field label="Primary Button" value={ht.heroPrimaryCta} onChange={(v) => setHome({ heroPrimaryCta: v })} />
          <Field label="Secondary Button" value={ht.heroSecondaryCta} onChange={(v) => setHome({ heroSecondaryCta: v })} />
          <Field label="Tertiary Button" value={ht.heroTertiaryCta} onChange={(v) => setHome({ heroTertiaryCta: v })} />
          <Field label="Hotspot 1 Tag" value={ht.hotspot1Label} onChange={(v) => setHome({ hotspot1Label: v })} />
        </div>
        <div style={{ marginTop: 12 }}>
          <ImageField label="Hero Main Photo" value={ht.heroImage} onChange={(v) => setHome({ heroImage: v })} />
        </div>
      </div>

      {/* Headings & Labels */}
      <div className="admin-card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Home Headings, Shop the Look & Bespoke Lab</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Field label="Curated Shapes Eyebrow" value={ht.shapesEyebrow} onChange={(v) => setHome({ shapesEyebrow: v })} />
          <Field label="Curated Shapes Heading" value={ht.shapesHeading} onChange={(v) => setHome({ shapesHeading: v })} />
          <Field label="Featured Drops Eyebrow" value={ht.featuredEyebrow} onChange={(v) => setHome({ featuredEyebrow: v })} />
          <Field label="Featured Drops Heading" value={ht.featuredHeading} onChange={(v) => setHome({ featuredHeading: v })} />
          <Field label="Shop the Look Title" value={ht.shopTheLookTitle} onChange={(v) => setHome({ shopTheLookTitle: v })} />
          <Field label="Shop the Look Button" value={ht.shopTheLookCta} onChange={(v) => setHome({ shopTheLookCta: v })} />
          <Field label="Bespoke Lab Heading" value={ht.bespokeHeading} onChange={(v) => setHome({ bespokeHeading: v })} />
          <Field label="Bespoke Button Text" value={ht.bespokeCta} onChange={(v) => setHome({ bespokeCta: v })} />
          <Field label="Heritage Banner Heading" value={ht.heritageHeading} onChange={(v) => setHome({ heritageHeading: v })} />
          <Field label="Footer Copyright ({year} auto)" value={draftConfig.footer.copyright} onChange={(v) => updateDraftConfig((p) => ({ ...p, footer: { ...p.footer, copyright: v } }))} />
        </div>
      </div>

      {/* Trust Strip 4 items */}
      <div className="admin-card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Trust Strip Assurances (4 Items)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
          {draftConfig.trustStrip.map((t, idx) => (
            <div key={t.id} style={{ padding: 12, borderRadius: 16, background: 'var(--bg-cream)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input className="input-pill" style={{ minHeight: 36, fontWeight: 700, fontSize: '0.84rem' }} value={t.title} onChange={(e) => updateDraftConfig((p) => ({ ...p, trustStrip: p.trustStrip.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)) }))} />
              <input className="input-pill" style={{ minHeight: 36, fontSize: '0.8rem' }} value={t.desc} onChange={(e) => updateDraftConfig((p) => ({ ...p, trustStrip: p.trustStrip.map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)) }))} />
            </div>
          ))}
        </div>
      </div>

      {/* Collection Banners */}
      <div className="admin-card">
        <h3 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Collection Page Banners (Men / Women / Kids)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          <Field label="Menswear Heading" value={ct.menHeading} onChange={(v) => setCol({ menHeading: v })} />
          <Field label="Womenswear Heading" value={ct.womenHeading} onChange={(v) => setCol({ womenHeading: v })} />
          <Field label="Kids Heading" value={ct.kidsHeading} onChange={(v) => setCol({ kidsHeading: v })} />
        </div>
      </div>
    </div>
  );
};

// ── D. FULL ABOUT US PAGE BUILDER ───────────────────────────────────────────
export const AboutBuilderTab = () => {
  const { draftConfig, updateDraftConfig } = useStore();
  const ab = draftConfig.about;
  const setAbout = (patch) => updateDraftConfig((p) => ({ ...p, about: { ...p.about, ...patch } }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="admin-card">
        <span className="eyebrow">Section D • About Us Builder</span>
        <h2 style={{ fontSize: '1.7rem', margin: '6px 0 14px' }}>Banner & Brand Story</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <Field label="Banner Eyebrow" value={ab.bannerEyebrow} onChange={(v) => setAbout({ bannerEyebrow: v })} />
          <Field label="Banner Title" value={ab.bannerTitle} onChange={(v) => setAbout({ bannerTitle: v })} />
        </div>
        <div style={{ marginTop: 12 }}>
          <Field label="Banner Subtitle" value={ab.bannerSubtitle} rows={2} onChange={(v) => setAbout({ bannerSubtitle: v })} />
        </div>
        <div style={{ marginTop: 12 }}>
          <ImageField label="Brand Heritage Image" value={ab.heritageImage} onChange={(v) => setAbout({ heritageImage: v })} />
        </div>
        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label className="field-label">Brand History Paragraphs</label>
          {ab.heritageParagraphs.map((para, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8 }}>
              <textarea
                className="input-rounded"
                rows={2}
                value={para}
                onChange={(e) => setAbout({ heritageParagraphs: ab.heritageParagraphs.map((x, i) => (i === idx ? e.target.value : x)) })}
              />
              <button type="button" className="btn-icon" onClick={() => setAbout({ heritageParagraphs: ab.heritageParagraphs.filter((_, i) => i !== idx) })}><Trash2 size={15} color="var(--danger-crimson)" /></button>
            </div>
          ))}
          <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setAbout({ heritageParagraphs: [...ab.heritageParagraphs, 'Write another story paragraph…'] })}>
            <Plus size={14} /> Add Story Paragraph
          </button>
        </div>
      </div>

      {/* Founder Note */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: '1.2rem' }}>Owner / Founder Note</h3>
          <button type="button" className={`status-pill ${ab.founderVisible === false ? 'status-pending' : 'status-delivered'}`} onClick={() => setAbout({ founderVisible: ab.founderVisible === false ? true : false })}>
            {ab.founderVisible === false ? 'Hidden' : 'Visible'}
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Field label="Founder Name" value={ab.founderName} onChange={(v) => setAbout({ founderName: v })} />
          <Field label="Title / Role" value={ab.founderRole} onChange={(v) => setAbout({ founderRole: v })} />
        </div>
        <div style={{ marginTop: 12 }}>
          <Field label="Founder Quote" value={ab.founderQuote} rows={2} onChange={(v) => setAbout({ founderQuote: v })} />
        </div>
        <div style={{ marginTop: 12 }}>
          <ImageField label="Founder Photo" value={ab.founderPhoto} onChange={(v) => setAbout({ founderPhoto: v })} />
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: '1.2rem' }}>Mission & Vision Cards</h3>
          <button type="button" className={`status-pill ${ab.missionVisible === false ? 'status-pending' : 'status-delivered'}`} onClick={() => setAbout({ missionVisible: ab.missionVisible === false ? true : false })}>
            {ab.missionVisible === false ? 'Hidden' : 'Visible'}
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
          <Field label="Mission Title" value={ab.missionTitle} onChange={(v) => setAbout({ missionTitle: v })} />
          <Field label="Vision Title" value={ab.visionTitle} onChange={(v) => setAbout({ visionTitle: v })} />
          <Field label="Mission Copy" value={ab.missionText} rows={2} onChange={(v) => setAbout({ missionText: v })} />
          <Field label="Vision Copy" value={ab.visionText} rows={2} onChange={(v) => setAbout({ visionText: v })} />
        </div>
      </div>

      {/* Timeline Milestones */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: '1.2rem' }}>Timeline Milestones ({ab.timeline.length})</h3>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setAbout({ timeline: [...ab.timeline, { id: `tl-${Date.now()}`, step: '2027', title: 'New Milestone', desc: 'Describe this milestone…' }] })}>
            <Plus size={14} /> Add Milestone
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ab.timeline.map((m, idx) => (
            <div key={m.id || idx} style={{ padding: 12, borderRadius: 16, background: 'var(--bg-cream)', display: 'grid', gridTemplateColumns: '120px 1fr 2fr auto', gap: 10, alignItems: 'center' }}>
              <input className="input-pill" style={{ minHeight: 36, fontSize: '0.82rem' }} value={m.step} onChange={(e) => setAbout({ timeline: ab.timeline.map((x, i) => (i === idx ? { ...x, step: e.target.value } : x)) })} placeholder="Year" />
              <input className="input-pill" style={{ minHeight: 36, fontSize: '0.84rem', fontWeight: 600 }} value={m.title} onChange={(e) => setAbout({ timeline: ab.timeline.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)) })} placeholder="Title" />
              <input className="input-pill" style={{ minHeight: 36, fontSize: '0.82rem' }} value={m.desc} onChange={(e) => setAbout({ timeline: ab.timeline.map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)) })} placeholder="Description" />
              <button type="button" className="btn-icon" style={{ width: 32, height: 32 }} onClick={() => setAbout({ timeline: ab.timeline.filter((_, i) => i !== idx) })}><Trash2 size={14} color="var(--danger-crimson)" /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Store Gallery */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: '1.2rem' }}>Store Gallery Images ({ab.gallery.length})</h3>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setAbout({ gallery: [...ab.gallery, { id: `g-${Date.now()}`, image: './images/hero-editorial.jpg', caption: 'New atelier highlight' }] })}>
            <Plus size={14} /> Add Photo
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ab.gallery.map((g, idx) => (
            <div key={g.id || idx} style={{ padding: 12, borderRadius: 16, background: 'var(--bg-cream)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input-pill" style={{ flex: 1, minHeight: 36, fontSize: '0.84rem' }} value={g.caption} onChange={(e) => setAbout({ gallery: ab.gallery.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x)) })} />
                <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => setAbout({ gallery: ab.gallery.filter((_, i) => i !== idx) })}><Trash2 size={14} color="var(--danger-crimson)" /></button>
              </div>
              <ImageField value={g.image} compact onChange={(v) => setAbout({ gallery: ab.gallery.map((x, i) => (i === idx ? { ...x, image: v } : x)) })} />
            </div>
          ))}
        </div>
      </div>

      {/* Custom Text + Image Blocks */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: '1.2rem' }}>Custom Text + Image Blocks ({(ab.customBlocks || []).length})</h3>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              setAbout({
                customBlocks: [
                  ...(ab.customBlocks || []),
                  { id: `cb-${Date.now()}`, title: 'New Story Spotlight', body: 'Add your custom story, press mention, or bridal appointment details here.', image: './images/women-banner.jpg', visible: true },
                ],
              })
            }
          >
            <Plus size={14} /> Add Custom Block
          </button>
        </div>
        {(ab.customBlocks || []).length === 0 ? (
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>No custom blocks yet — click “Add Custom Block” to append rich story sections to the About page.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ab.customBlocks.map((blk, idx) => (
              <div key={blk.id} style={{ padding: 14, borderRadius: 18, background: 'var(--bg-cream)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input className="input-pill" style={{ flex: 1, minHeight: 38, fontWeight: 600 }} value={blk.title} onChange={(e) => setAbout({ customBlocks: ab.customBlocks.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)) })} />
                  <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => setAbout({ customBlocks: moveItem(ab.customBlocks, idx, -1) })}><ArrowUp size={14} /></button>
                  <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => setAbout({ customBlocks: moveItem(ab.customBlocks, idx, 1) })}><ArrowDown size={14} /></button>
                  <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => setAbout({ customBlocks: ab.customBlocks.map((x, i) => (i === idx ? { ...x, visible: x.visible === false ? true : false } : x)) })}>
                    {blk.visible === false ? <EyeOff size={14} color="var(--logo-red)" /> : <Eye size={14} />}
                  </button>
                  <button type="button" className="btn-icon" style={{ width: 34, height: 34 }} onClick={() => setAbout({ customBlocks: ab.customBlocks.filter((_, i) => i !== idx) })}><Trash2 size={14} color="var(--danger-crimson)" /></button>
                </div>
                <textarea className="input-rounded" rows={2} value={blk.body} onChange={(e) => setAbout({ customBlocks: ab.customBlocks.map((x, i) => (i === idx ? { ...x, body: e.target.value } : x)) })} />
                <ImageField value={blk.image} compact onChange={(v) => setAbout({ customBlocks: ab.customBlocks.map((x, i) => (i === idx ? { ...x, image: v } : x)) })} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ── E. ADVANCED CUSTOM COLOR PALETTE & BRANDING ─────────────────────────────
const PALETTE_FIELDS = [
  { key: 'primaryDark', label: 'Primary Dark (Hero / Footer)' },
  { key: 'primaryAccent', label: 'Primary Accent (Hover / Crimson)' },
  { key: 'logoRed', label: 'Heritage Badge / Red Accent' },
  { key: 'secondaryTaupe', label: 'Secondary Taupe' },
  { key: 'sandDivider', label: 'Soft Sand Divider' },
  { key: 'bgCream', label: 'Page Background Cream' },
  { key: 'cardBg', label: 'Card Surface BG' },
  { key: 'inkPrimary', label: 'Heading / Primary Text' },
  { key: 'inkSecondary', label: 'Body / Secondary Text' },
];

export const BrandingPaletteTab = () => {
  const { draftConfig, updateDraftConfig, saveCustomPalette, setTheme } = useStore();
  const [paletteName, setPaletteName] = useState('');
  const pal = draftConfig.branding.palette;

  const setColor = (key, hex) =>
    updateDraftConfig((p) => ({
      ...p,
      branding: { ...p.branding, activePresetId: 'custom', palette: { ...p.branding.palette, [key]: hex } },
    }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Saved Preset Grid */}
      <div className="admin-card">
        <span className="eyebrow">Section E • Brand Identity</span>
        <h2 style={{ fontSize: '1.7rem', margin: '6px 0 12px' }}>Preset & Saved Custom Palettes</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          {draftConfig.branding.savedPalettes.map((tp) => {
            const isActive = draftConfig.branding.activePresetId === tp.id;
            return (
              <button
                key={tp.id}
                type="button"
                onClick={() => setTheme(tp.id)}
                style={{
                  textAlign: 'left',
                  padding: 16,
                  borderRadius: 20,
                  background: 'var(--bg-cream)',
                  border: isActive ? '2.5px solid var(--primary-dark)' : '1.5px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', gap: 5, marginBottom: 10 }}>
                  {[tp.palette.primaryDark, tp.palette.primaryAccent, tp.palette.sandDivider, tp.palette.bgCream].map((hex, i) => (
                    <span key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: hex, border: '1px solid rgba(0,0,0,0.12)' }} />
                  ))}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--primary-dark)' }}>{tp.name}</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>{isActive ? 'Active Now' : tp.tag}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Hex & Color Pickers */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.25rem', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Palette size={18} /> Custom Palette Studio
          </h3>
          <form
            style={{ display: 'flex', gap: 8 }}
            onSubmit={(e) => {
              e.preventDefault();
              saveCustomPalette(paletteName);
              setPaletteName('');
            }}
          >
            <input className="input-pill" style={{ width: 200, minHeight: 38 }} placeholder="Name my palette…" value={paletteName} onChange={(e) => setPaletteName(e.target.value)} />
            <button type="submit" className="btn btn-primary btn-sm">
              <Sparkles size={14} /> Save My Custom Palette
            </button>
          </form>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
          {PALETTE_FIELDS.map(({ key, label }) => (
            <div key={key} style={{ padding: 12, borderRadius: 16, background: 'var(--bg-cream)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--primary-dark)' }}>{label}</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(pal[key] || '') ? pal[key] : '#531B24'}
                  onChange={(e) => setColor(key, e.target.value.toUpperCase())}
                  style={{ width: 42, height: 36, borderRadius: 10, border: 'none', cursor: 'pointer', background: 'none' }}
                />
                <input
                  className="input-pill"
                  style={{ flex: 1, minHeight: 36, fontSize: '0.84rem', fontFamily: 'monospace' }}
                  value={pal[key] || ''}
                  onChange={(e) => setColor(key, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 12 }}>
          Tip: Toggle <strong>Preview Changes on Storefront</strong> above to inspect your draft colors live on every page, then click <strong>Save & Publish</strong>!
        </p>
      </div>

      {/* Live Logo & Favicon Uploader */}
      <div className="admin-card">
        <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Live Logo & Favicon Updater</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <ImageField
            label="Header / Light Background Logo"
            value={draftConfig.branding.logoRedUrl}
            onChange={(v) => updateDraftConfig((p) => ({ ...p, branding: { ...p.branding, logoRedUrl: v } }))}
          />
          <ImageField
            label="Footer / Dark Background Logo"
            value={draftConfig.branding.logoCreamUrl}
            onChange={(v) => updateDraftConfig((p) => ({ ...p, branding: { ...p.branding, logoCreamUrl: v } }))}
          />
          <ImageField
            label="Browser Favicon"
            value={draftConfig.branding.faviconUrl}
            onChange={(v) => updateDraftConfig((p) => ({ ...p, branding: { ...p.branding, faviconUrl: v } }))}
          />
        </div>
      </div>
    </div>
  );
};
