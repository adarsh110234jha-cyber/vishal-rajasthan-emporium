// ============================================================================
// Parent-Child Product Variant Utilities (SKU, Combination Matrix, Live Stock)
// ============================================================================

export const LOW_STOCK_THRESHOLD = 5;

const slugCode = (str, len = 3) =>
  String(str || 'VAR')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, len) || 'VAR';

export function generateSku(skuPrefix, colorName, sizeLabel) {
  const prefix = String(skuPrefix || 'VRE').toUpperCase().replace(/[^A-Z0-9-]+/g, '').replace(/-+/g, '-');
  const col = slugCode(colorName, 3);
  const sz = String(sizeLabel || 'OS').toUpperCase().replace(/[^A-Z0-9]+/g, '');
  return `${prefix}-${col}-${sz}`;
}

/**
 * Generates Color × Size variant combinations while preserving existing
 * SKU / stock / priceOverride / image data for matching pairs.
 */
export function buildVariantMatrix(skuPrefix, colors = [], sizes = [], existingVariants = [], defaultStock = 12) {
  const existingMap = new Map(
    (existingVariants || []).map((v) => [`${v.color}__${v.size}`.toLowerCase(), v])
  );
  const rows = [];
  for (const c of colors) {
    const colorName = typeof c === 'string' ? c : c.name;
    const hex = typeof c === 'string' ? '#531B24' : c.hex || '#531B24';
    const image = typeof c === 'string' ? '' : c.image || '';
    const thumbImage = typeof c === 'string' ? '' : c.thumbImage || c.image || '';
    for (const s of sizes) {
      const sizeLabel = String(s).trim();
      if (!colorName || !sizeLabel) continue;
      const key = `${colorName}__${sizeLabel}`.toLowerCase();
      const prev = existingMap.get(key);
      rows.push({
        sku: prev?.sku || generateSku(skuPrefix, colorName, sizeLabel),
        color: colorName,
        hex,
        size: sizeLabel,
        stock: prev ? Math.max(0, Number(prev.stock ?? 0)) : Math.max(0, Number(defaultStock)),
        priceOverride: prev?.priceOverride ?? null,
        image: prev?.image || image || '',
        thumbImage: prev?.thumbImage || thumbImage || '',
      });
    }
  }
  return rows;
}

/**
 * Ensures any product (including legacy items saved in localStorage) always
 * has a valid Parent-Child `variants[]` array.
 */
export function hydrateProductVariants(product) {
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product;
  }
  const colors = product.colors?.length
    ? product.colors
    : [{ name: 'Signature', hex: '#531B24', image: product.images?.[0] || '' }];
  const sizes = product.sizes?.length ? product.sizes : ['M', 'L'];
  const totalStock = Math.max(0, Number(product.stock ?? 20));
  const perVariant = Math.max(1, Math.round(totalStock / Math.max(1, colors.length * sizes.length)));

  const variants = buildVariantMatrix(
    product.sku || product.id || 'VRE',
    colors,
    sizes,
    [],
    perVariant
  );

  // Add realistic stock variety for seeded products (shows In Stock, Low Stock 1–5, and Out of Stock 0!)
  const seedHash = String(product.id || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const adjusted = variants.map((v, idx) => {
    let stock = 10 + ((seedHash + idx * 7) % 35); // 10–44 normal stock
    if (product.id === 'vre-m-01' && v.color === 'Deep Bordeaux' && v.size === 'XS') stock = 0;
    else if (product.id === 'vre-m-01' && v.color === 'Deep Bordeaux' && v.size === 'M') stock = 4;
    else if (product.id === 'vre-m-02' && v.color === 'Deep Bordeaux' && v.size === 'S') stock = 0;
    else if (product.id === 'vre-m-02' && v.color === 'Deep Bordeaux' && v.size === 'L') stock = 3;
    else if (product.id === 'vre-w-01' && v.color === 'Deep Bordeaux' && v.size === 'L') stock = 2;
    else if (product.id === 'vre-w-01' && v.color === 'Champagne Sand' && v.size === 'XXL') stock = 0;
    else if (product.id === 'vre-w-04' && v.color === 'Wine Velvet' && v.size === 'M') stock = 3;
    else if (idx === variants.length - 1 && seedHash % 3 === 0) stock = 0;
    else if (idx === 0 && seedHash % 4 === 0) stock = 3;
    return { ...v, stock };
  });

  return {
    ...product,
    variants: adjusted,
    stock: adjusted.reduce((sum, v) => sum + v.stock, 0),
  };
}

export function getVariant(product, colorName, sizeLabel) {
  if (!product?.variants?.length) return null;
  return (
    product.variants.find(
      (v) =>
        String(v.color).toLowerCase() === String(colorName || '').toLowerCase() &&
        String(v.size).toLowerCase() === String(sizeLabel || '').toLowerCase()
    ) || null
  );
}

export function getEffectivePrice(product, variant) {
  if (variant?.priceOverride !== null && variant?.priceOverride !== undefined && variant?.priceOverride !== '' && Number(variant.priceOverride) > 0) {
    return Number(variant.priceOverride);
  }
  return Number(product?.price || 0);
}

export function getColorStock(product, colorName) {
  if (!product?.variants?.length) return Number(product?.stock || 0);
  return product.variants
    .filter((v) => String(v.color).toLowerCase() === String(colorName || '').toLowerCase())
    .reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0);
}

export function getSizeStockAcrossColors(product, sizeLabel) {
  if (!product?.variants?.length) return Number(product?.stock || 0);
  return product.variants
    .filter((v) => String(v.size).toLowerCase() === String(sizeLabel || '').toLowerCase())
    .reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0);
}

export function getTotalStock(product) {
  if (!product?.variants?.length) return Math.max(0, Number(product?.stock || 0));
  return product.variants.reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0);
}

/**
 * Returns customer-facing stock display state:
 *  stock > 5    → 'in'  ("In Stock")
 *  1 <= stock<=5→ 'low' ("Only X left in stock!")
 *  stock === 0  → 'out' ("Out of Stock")
 */
export function getStockStatus(stock) {
  const n = Math.max(0, Number(stock || 0));
  if (n === 0) return { level: 'out', label: 'Out of Stock', count: 0 };
  if (n <= LOW_STOCK_THRESHOLD) {
    return { level: 'low', label: `Only ${n} left in stock!`, count: n };
  }
  return { level: 'in', label: 'In Stock', count: n };
}

export function getLowStockVariants(products = []) {
  const alerts = [];
  for (const p of products) {
    for (const v of p.variants || []) {
      const qty = Math.max(0, Number(v.stock || 0));
      if (qty <= LOW_STOCK_THRESHOLD) {
        alerts.push({
          productId: p.id,
          productName: p.name,
          category: p.category,
          sku: v.sku,
          color: v.color,
          hex: v.hex,
          size: v.size,
          stock: qty,
          status: qty === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
          price: getEffectivePrice(p, v),
        });
      }
    }
  }
  return alerts.sort((a, b) => a.stock - b.stock);
}
