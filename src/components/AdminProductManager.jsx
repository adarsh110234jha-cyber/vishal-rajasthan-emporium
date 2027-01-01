import React, { useState } from 'react';
import {
  Plus, Trash2, Pencil, AlertTriangle, CheckCircle2, Sparkles, Upload, X, Layers, Image as ImageIcon
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/catalog';
import { buildVariantMatrix, getTotalStock, LOW_STOCK_THRESHOLD } from '../utils/variantUtils';
import { compressImageClientSide, formatBytes } from '../utils/imageOptimizer';

const ADULT_SIZE_PRESET = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const KIDS_SIZE_PRESET = ['2–3Y', '4–5Y', '6–7Y', '8–9Y', '10–12Y', '13–14Y'];

export const AdminProductManager = () => {
  const {
    products,
    lowStockVariants,
    addProduct,
    updateProduct,
    updateVariantStock,
    deleteProduct,
    showToast,
  } = useStore();

  const [alertFilter, setAlertFilter] = useState('ALL'); // ALL | OOS | LOW
  const [showAlerts, setShowAlerts] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProdId, setEditingProdId] = useState(null); // null = closed, 'NEW' = create, id = edit

  // Editor form state
  const [form, setForm] = useState(null);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#531B24');
  const [newSizeLabel, setNewSizeLabel] = useState('');
  const [bulkStockVal, setBulkStockVal] = useState(25);
  const [compressing, setCompressing] = useState(false);
  const [uploadStats, setUploadStats] = useState([]); // recent compression reports
  const [preferAvif, setPreferAvif] = useState(false);

  const openCreate = () => {
    const skuPrefix = `VRE-N${Math.floor(100 + Math.random() * 899)}`;
    const colors = [
      { name: 'Deep Bordeaux', hex: '#531B24', image: '', thumbImage: '' },
      { name: 'Warm Sand', hex: '#C6B7A2', image: '', thumbImage: '' },
    ];
    const sizes = ['S', 'M', 'L', 'XL'];
    setForm({
      id: `vre-custom-${Date.now()}`,
      sku: skuPrefix,
      name: '',
      gender: 'men',
      category: 'Kurtas & Ethnic',
      price: 4990,
      comparePrice: 5990,
      fabric: 'Chanderi Silk',
      gsm: '165 GSM',
      fit: 'Regular',
      badge: 'New Drop',
      description: 'Crafted in our Jaipur heritage atelier with breathable handloom textiles.',
      care: 'Dry clean recommended.',
      images: [],
      thumbnails: [],
      colors,
      sizes,
      variants: buildVariantMatrix(skuPrefix, colors, sizes, [], 25),
    });
    setUploadStats([]);
    setEditingProdId('NEW');
  };

  const openEdit = (prod) => {
    setForm({
      ...prod,
      colors: (prod.colors || []).map((c) => ({ ...c })),
      sizes: [...(prod.sizes || [])],
      images: [...(prod.images || [])],
      thumbnails: [...(prod.thumbnails || prod.images || [])],
      variants: (prod.variants || []).map((v) => ({ ...v })),
    });
    setUploadStats([]);
    setEditingProdId(prod.id);
  };

  const handleCompressUpload = async (fileList, targetColorName = null) => {
    if (!fileList || fileList.length === 0) return;
    setCompressing(true);
    try {
      const files = Array.from(fileList);
      const newStats = [];
      const newDetailUrls = [];
      const newThumbUrls = [];

      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const result = await compressImageClientSide(file, {
          detailMaxWidth: 1000,
          thumbMaxWidth: 400,
          quality: 0.78,
          preferAvif,
        });
        newDetailUrls.push(result.detailUrl);
        newThumbUrls.push(result.thumbUrl);
        newStats.push({
          name: file.name,
          format: result.format,
          from: formatBytes(result.originalBytes),
          to: formatBytes(result.detailBytes),
          thumb: formatBytes(result.thumbBytes),
          dims: result.detailDimensions,
          savedPct: result.savedPct,
          quality: result.qualityUsed,
        });
      }

      if (newDetailUrls.length > 0) {
        setForm((prev) => {
          const nextImages = [...(prev.images || []), ...newDetailUrls];
          const nextThumbs = [...(prev.thumbnails || []), ...newThumbUrls];
          let nextColors = prev.colors;
          let nextVariants = prev.variants;

          // If uploaded directly for a specific Color, attach detail + thumb URL to that color & its variant rows!
          if (targetColorName) {
            const detailUrl = newDetailUrls[0];
            const thumbUrl = newThumbUrls[0];
            nextColors = prev.colors.map((c) =>
              c.name === targetColorName ? { ...c, image: detailUrl, thumbImage: thumbUrl } : c
            );
            nextVariants = prev.variants.map((v) =>
              v.color === targetColorName ? { ...v, image: detailUrl, thumbImage: thumbUrl } : v
            );
          }

          return {
            ...prev,
            images: nextImages,
            thumbnails: nextThumbs,
            colors: nextColors,
            variants: nextVariants,
          };
        });
        setUploadStats((prev) => [...newStats, ...prev].slice(0, 6));
        showToast(`Compressed ${newDetailUrls.length} photo(s) to WebP (~${newStats[0].to})!`);
      }
    } catch {
      showToast('Could not compress image — try JPG, PNG, or WebP', 'error');
    } finally {
      setCompressing(false);
    }
  };

  const handleGenerateMatrix = () => {
    if (!form.colors.length || !form.sizes.length) {
      showToast('Add at least 1 color and 1 size first', 'error');
      return;
    }
    const next = buildVariantMatrix(form.sku, form.colors, form.sizes, form.variants, bulkStockVal);
    setForm((prev) => ({ ...prev, variants: next }));
    showToast(`Generated ${next.length} Color × Size variant combinations`);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const finalImages = form.images?.length
      ? form.images
      : [form.gender === 'women' ? './images/women-anarkali-wine.jpg' : './images/men-kurta-wine.jpg'];
    const finalThumbs = form.thumbnails?.length ? form.thumbnails : finalImages;

    const payload = {
      ...form,
      price: Math.max(0, Number(form.price || 0)),
      comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined,
      images: finalImages,
      thumbnails: finalThumbs,
      variants: form.variants.map((v) => ({
        ...v,
        stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
        priceOverride: v.priceOverride === '' || v.priceOverride === null ? null : Number(v.priceOverride),
      })),
    };

    if (editingProdId === 'NEW') {
      addProduct({
        ...payload,
        rating: 4.9,
        reviews: 1,
        featured: true,
        newest: true,
        bestseller: false,
      });
    } else {
      updateProduct(editingProdId, payload);
    }
    setEditingProdId(null);
    setForm(null);
  };

  const oosCount = lowStockVariants.filter((a) => a.status === 'OUT_OF_STOCK').length;
  const lowCount = lowStockVariants.filter((a) => a.status === 'LOW_STOCK').length;
  const visibleAlerts = lowStockVariants.filter((a) =>
    alertFilter === 'OOS' ? a.status === 'OUT_OF_STOCK' : alertFilter === 'LOW' ? a.status === 'LOW_STOCK' : true
  );

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      (p.variants || []).some((v) => v.sku.toLowerCase().includes(q))
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="eyebrow">Parent-Child Inventory & WebP Pipeline</span>
          <h2 style={{ fontSize: '1.9rem', marginTop: 4 }}>Catalog & Variants ({products.length})</h2>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Product & Variants
        </button>
      </div>

      {/* Low Stock & Out of Stock Alert List */}
      <div className="admin-card" style={{ borderColor: oosCount > 0 ? 'rgba(164, 22, 26, 0.25)' : 'var(--border-subtle)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <AlertTriangle size={18} color={oosCount > 0 ? 'var(--danger-crimson)' : 'var(--warning-amber)'} />
            <h3 style={{ fontSize: '1.15rem' }}>Stock Alerts</h3>
            <span className="status-pill status-pending">{oosCount} Out of Stock</span>
            <span className="status-pill status-tailoring">{lowCount} Low Stock (1–{LOW_STOCK_THRESHOLD})</span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[['ALL', 'All'], ['OOS', 'Out of Stock'], ['LOW', 'Low Stock']].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`sub-pill ${alertFilter === k ? 'active' : ''}`}
                style={{ minHeight: 32, padding: '0 12px', fontSize: '0.75rem' }}
                onClick={() => {
                  setAlertFilter(k);
                  setShowAlerts(true);
                }}
              >
                {lbl}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ minHeight: 32, padding: '0 12px' }}
              onClick={() => setShowAlerts((v) => !v)}
            >
              {showAlerts ? 'Collapse' : 'Expand'}
            </button>
          </div>
        </div>

        {showAlerts && (
          visibleAlerts.length === 0 ? (
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--success-sage)', fontSize: '0.86rem', fontWeight: 600 }}>
              <CheckCircle2 size={16} /> Every variant is comfortably stocked!
            </div>
          ) : (
            <div className="admin-table-wrap" style={{ marginTop: 12, maxHeight: 280, overflowY: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product</th>
                    <th>Variant</th>
                    <th>Status</th>
                    <th>Quick Restock</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleAlerts.slice(0, 20).map((a) => (
                    <tr key={a.sku}>
                      <td><code style={{ fontSize: '0.76rem' }}>{a.sku}</code></td>
                      <td><strong>{a.productName}</strong></td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 12, height: 12, borderRadius: '50%', background: a.hex || '#531B24', border: '1px solid rgba(0,0,0,0.18)' }} />
                          {a.color} • {a.size}
                        </span>
                      </td>
                      <td>
                        <span className={`status-pill ${a.stock === 0 ? 'status-pending' : 'status-tailoring'}`}>
                          {a.stock === 0 ? 'Out of Stock' : `${a.stock} left`}
                        </span>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          className="input-pill"
                          style={{ width: 78, minHeight: 32, padding: '0 10px', fontSize: '0.82rem' }}
                          value={a.stock}
                          onChange={(e) => updateVariantStock(a.productId, a.sku, e.target.value)}
                          aria-label={`Restock ${a.sku}`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      {/* Add / Edit Product + Variant Matrix + Image Compressor Form */}
      {form && (
        <form className="admin-card" onSubmit={handleSaveProduct} style={{ border: '1.5px solid var(--primary-dark)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <span className="eyebrow">{editingProdId === 'NEW' ? 'New Parent Product' : 'Edit Parent & Children'}</span>
              <h3 style={{ fontSize: '1.4rem', marginTop: 2 }}>
                {editingProdId === 'NEW' ? 'Add Product with Variants' : `Editing: ${form.name}`}
              </h3>
            </div>
            <button type="button" className="btn-icon" onClick={() => { setEditingProdId(null); setForm(null); }} aria-label="Close editor">
              <X size={20} />
            </button>
          </div>

          {/* Core Parent Fields */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            <div>
              <label className="field-label">Product Name *</label>
              <input required className="input-pill" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Amber Zari Kurta" />
            </div>
            <div>
              <label className="field-label">SKU Prefix *</label>
              <input required className="input-pill" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })} />
            </div>
            <div>
              <label className="field-label">Collection</label>
              <select className="input-pill" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="men">Menswear</option>
                <option value="women">Womenswear</option>
                <option value="kids">Kids</option>
              </select>
            </div>
            <div>
              <label className="field-label">Category</label>
              <input className="input-pill" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Base Price (₹) *</label>
              <input required type="number" min="0" className="input-pill" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Fabric</label>
              <input className="input-pill" value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} />
            </div>
          </div>

          {/* ── AUTO IMAGE COMPRESSION & OPTIMIZATION PIPELINE ── */}
          <div style={{ marginTop: 20, padding: 16, borderRadius: 20, background: 'var(--bg-cream)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <div>
                <h4 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <ImageIcon size={16} color="var(--primary-dark)" /> Smart Image Optimizer (Auto WebP / EXIF Stripped)
                </h4>
                <p style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                  Upload raw multi-MB photos — automatically resized to <strong>1000px detail</strong> + <strong>400px thumb</strong> (~30–80 KB WebP) before saving.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={preferAvif} onChange={(e) => setPreferAvif(e.target.checked)} />
                  Prefer AVIF (fallback WebP)
                </label>
                <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> {compressing ? 'Compressing…' : 'Upload High-Res Photos'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      handleCompressUpload(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            {uploadStats.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                {uploadStats.map((st, i) => (
                  <div key={i} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', padding: '7px 12px', borderRadius: 12, background: '#E3F2E8', color: '#1E5A38', fontSize: '0.76rem', fontWeight: 600 }}>
                    <CheckCircle2 size={14} />
                    <span>{st.name}</span>
                    <span>{st.from} → <strong>{st.to}</strong> ({st.format}, {st.dims}, q{st.quality})</span>
                    <span>Thumb: {st.thumb}</span>
                    <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{st.savedPct}% smaller • EXIF stripped</span>
                  </div>
                ))}
              </div>
            )}

            {form.images?.length > 0 && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {form.images.map((src, i) => (
                  <div key={i} style={{ position: 'relative', width: 64, height: 82, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                    <img src={src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          images: p.images.filter((_, idx) => idx !== i),
                          thumbnails: (p.thumbnails || []).filter((_, idx) => idx !== i),
                        }))
                      }
                      style={{ position: 'absolute', top: 3, right: 3, width: 20, height: 20, borderRadius: '50%', background: 'rgba(0,0,0,0.65)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      aria-label="Remove image"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── COLORS & SIZES ATTRIBUTE BUILDER ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginTop: 18 }}>
            {/* Colors */}
            <div style={{ padding: 14, borderRadius: 18, background: 'var(--bg-cream)' }}>
              <label className="field-label">Colors (with swatch + optional color photo)</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                {form.colors.map((c, idx) => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface-pure)', padding: '6px 10px', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>
                    <span style={{ width: 18, height: 18, borderRadius: '50%', background: c.hex, border: '1px solid rgba(0,0,0,0.16)', flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: '0.82rem', fontWeight: 600 }}>{c.name}</span>
                    <label className="btn btn-outline btn-sm" style={{ minHeight: 28, padding: '0 8px', fontSize: '0.7rem', cursor: 'pointer' }} title={`Upload WebP image for ${c.name}`}>
                      <Upload size={11} /> Img
                      <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { handleCompressUpload(e.target.files, c.name); e.target.value = ''; }} />
                    </label>
                    <button type="button" onClick={() => setForm((p) => ({ ...p, colors: p.colors.filter((_, i) => i !== idx) }))} aria-label="Remove color">
                      <Trash2 size={13} color="var(--danger-crimson)" />
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input type="color" value={newColorHex} onChange={(e) => setNewColorHex(e.target.value)} style={{ width: 38, height: 36, borderRadius: 8, border: 'none', cursor: 'pointer' }} />
                <input className="input-pill" style={{ flex: 1, minHeight: 36, fontSize: '0.82rem' }} placeholder="e.g. Obsidian Black" value={newColorName} onChange={(e) => setNewColorName(e.target.value)} />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ minHeight: 36 }}
                  onClick={() => {
                    const nm = newColorName.trim();
                    if (!nm || form.colors.some((x) => x.name.toLowerCase() === nm.toLowerCase())) return;
                    setForm((p) => ({ ...p, colors: [...p.colors, { name: nm, hex: newColorHex, image: '', thumbImage: '' }] }));
                    setNewColorName('');
                  }}
                >
                  + Add
                </button>
              </div>
            </div>

            {/* Sizes */}
            <div style={{ padding: 14, borderRadius: 18, background: 'var(--bg-cream)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label className="field-label" style={{ marginBottom: 0 }}>Sizes</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="care-pill" onClick={() => setForm((p) => ({ ...p, sizes: ADULT_SIZE_PRESET }))}>XS–XXL</button>
                  <button type="button" className="care-pill" onClick={() => setForm((p) => ({ ...p, sizes: KIDS_SIZE_PRESET }))}>Kids</button>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {form.sizes.map((sz) => (
                  <span key={sz} className="gsm-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    {sz}
                    <button type="button" onClick={() => setForm((p) => ({ ...p, sizes: p.sizes.filter((x) => x !== sz) }))} aria-label={`Remove ${sz}`}>
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input className="input-pill" style={{ flex: 1, minHeight: 36, fontSize: '0.82rem' }} placeholder="Add size (e.g. 3XL)" value={newSizeLabel} onChange={(e) => setNewSizeLabel(e.target.value)} />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ minHeight: 36 }}
                  onClick={() => {
                    const s = newSizeLabel.trim();
                    if (!s || form.sizes.includes(s)) return;
                    setForm((p) => ({ ...p, sizes: [...p.sizes, s] }));
                    setNewSizeLabel('');
                  }}
                >
                  + Add
                </button>
              </div>
            </div>
          </div>

          {/* ── AUTO-GENERATE VARIANT COMBINATIONS TABLE ── */}
          <div style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <h4 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                <Layers size={16} /> Variant Matrix ({form.variants.length} combinations)
              </h4>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>Default Stock:</span>
                <input type="number" min="0" className="input-pill" style={{ width: 76, minHeight: 34, padding: '0 10px', fontSize: '0.82rem' }} value={bulkStockVal} onChange={(e) => setBulkStockVal(Number(e.target.value))} />
                <button type="button" className="btn btn-sand btn-sm" onClick={handleGenerateMatrix}>
                  <Sparkles size={14} /> Generate Combinations
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      variants: p.variants.map((v) => ({ ...v, stock: Math.max(0, Number(bulkStockVal) || 0) })),
                    }))
                  }
                >
                  Apply to All
                </button>
              </div>
            </div>

            <div className="admin-table-wrap" style={{ maxHeight: 300, overflowY: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 16 }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>SKU Code</th>
                    <th>Color</th>
                    <th>Size</th>
                    <th>Stock Qty</th>
                    <th>Price Override (₹)</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {form.variants.map((v, idx) => (
                    <tr key={`${v.sku}-${idx}`}>
                      <td>
                        <input
                          className="input-pill"
                          style={{ minWidth: 145, minHeight: 32, padding: '0 10px', fontSize: '0.76rem', fontFamily: 'monospace' }}
                          value={v.sku}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              variants: p.variants.map((x, i) => (i === idx ? { ...x, sku: e.target.value.toUpperCase() } : x)),
                            }))
                          }
                        />
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
                          <span style={{ width: 12, height: 12, borderRadius: '50%', background: v.hex || '#531B24', border: '1px solid rgba(0,0,0,0.18)' }} />
                          {v.color}
                        </span>
                      </td>
                      <td><strong>{v.size}</strong></td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          className="input-pill"
                          style={{
                            width: 82,
                            minHeight: 32,
                            padding: '0 10px',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            color: Number(v.stock) === 0 ? 'var(--danger-crimson)' : Number(v.stock) <= 5 ? 'var(--warning-amber)' : 'var(--success-sage)',
                          }}
                          value={v.stock}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              variants: p.variants.map((x, i) => (i === idx ? { ...x, stock: Math.max(0, Number(e.target.value)) } : x)),
                            }))
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          placeholder={`Base ₹${form.price}`}
                          className="input-pill"
                          style={{ width: 118, minHeight: 32, padding: '0 10px', fontSize: '0.8rem' }}
                          value={v.priceOverride ?? ''}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              variants: p.variants.map((x, i) => (i === idx ? { ...x, priceOverride: e.target.value } : x)),
                            }))
                          }
                        />
                      </td>
                      <td>
                        <button type="button" className="btn-icon" style={{ width: 30, height: 30 }} onClick={() => setForm((p) => ({ ...p, variants: p.variants.filter((_, i) => i !== idx) }))}>
                          <Trash2 size={14} color="var(--danger-crimson)" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <button type="button" className="btn btn-outline" onClick={() => { setEditingProdId(null); setForm(null); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg">
              {editingProdId === 'NEW' ? 'Publish Product & Variants' : 'Save Variant Updates'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Main Catalog Table */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <input
            className="input-pill"
            style={{ maxWidth: 320, minHeight: 38, fontSize: '0.84rem' }}
            placeholder="Search by name, category, or variant SKU…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            Total Units Across Store: <strong>{products.reduce((s, p) => s + getTotalStock(p), 0)}</strong>
          </span>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Collection</th>
                <th>Base Price</th>
                <th>Variants</th>
                <th>Total Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => {
                const total = getTotalStock(p);
                const oos = (p.variants || []).filter((v) => Number(v.stock) === 0).length;
                const low = (p.variants || []).filter((v) => Number(v.stock) > 0 && Number(v.stock) <= LOW_STOCK_THRESHOLD).length;
                return (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{p.sku} • {p.fabric}</div>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{p.kidGroup ? `Kids (${p.kidGroup})` : p.gender}</td>
                    <td><strong>{formatINR(p.price)}</strong></td>
                    <td>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{(p.variants || []).length} SKUs</div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 3 }}>
                        {oos > 0 && <span className="status-pill status-pending" style={{ fontSize: '0.65rem', padding: '2px 7px' }}>{oos} OOS</span>}
                        {low > 0 && <span className="status-pill status-tailoring" style={{ fontSize: '0.65rem', padding: '2px 7px' }}>{low} Low</span>}
                      </div>
                    </td>
                    <td><strong>{total}</strong></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" style={{ minHeight: 32, padding: '0 10px' }} onClick={() => openEdit(p)}>
                          <Pencil size={13} /> Edit Variants
                        </button>
                        <button type="button" className="btn-icon" style={{ width: 32, height: 32 }} onClick={() => deleteProduct(p.id)} aria-label="Delete product">
                          <Trash2 size={14} color="var(--danger-crimson)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminProductManager;
