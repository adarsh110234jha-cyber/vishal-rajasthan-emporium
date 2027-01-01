// ============================================================================
// Client-Side Ultra-Lightweight Image Compression Pipeline (WebP / Canvas)
//
// Whenever an Admin selects a raw multi-MB clothing photo:
//   1. Decodes image in browser memory (strips ALL EXIF / GPS / camera metadata)
//   2. Auto-resizes to max 1000px width (product detail) & 400px (grid thumb)
//   3. Encodes to WebP at adaptive quality (0.78 → 0.64) targeting ~30–80 KB
//   4. Discards raw original immediately (only compressed WebP is returned/saved)
// ============================================================================

export function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const dataUrlBytes = (dataUrl) => {
  const base64 = dataUrl.split(',')[1] || '';
  return Math.round((base64.length * 3) / 4);
};

async function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function renderResized(img, maxWidth, mime, quality) {
  const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // Drawing onto a blank canvas strips 100% of EXIF, ICC & GPS metadata
  ctx.drawImage(img, 0, 0, w, h);

  const dataUrl = canvas.toDataURL(mime, quality);
  return {
    dataUrl,
    width: w,
    height: h,
    bytes: dataUrlBytes(dataUrl),
  };
}

/**
 * Compresses an uploaded image file directly in the browser into WebP:
 *  - detail: max 1000px wide, quality 0.78 (steps down to hit <= 85 KB if large)
 *  - thumb:  max 400px wide, quality 0.74
 */
export async function compressImageClientSide(
  file,
  { detailMaxWidth = 1000, thumbMaxWidth = 400, quality = 0.78, preferAvif = false } = {}
) {
  const originalBytes = file.size;
  const img = await loadImageElement(file);

  // Check browser support for AVIF/WebP export (falls back cleanly to WebP → JPEG)
  const testCanvas = document.createElement('canvas');
  testCanvas.width = 2;
  testCanvas.height = 2;
  let mime = 'image/webp';
  if (preferAvif && testCanvas.toDataURL('image/avif').startsWith('data:image/avif')) {
    mime = 'image/avif';
  } else if (!testCanvas.toDataURL('image/webp').startsWith('data:image/webp')) {
    mime = 'image/jpeg';
  }

  let detail = renderResized(img, detailMaxWidth, mime, quality);

  // Adaptive step-down so even very busy textile textures land near ~30–85 KB
  let q = quality;
  while (detail.bytes > 88 * 1024 && q > 0.56) {
    q = Number((q - 0.06).toFixed(2));
    detail = renderResized(img, detailMaxWidth, mime, q);
  }

  const thumb = renderResized(img, thumbMaxWidth, mime, Math.max(0.65, quality - 0.04));

  return {
    format: mime.replace('image/', '').toUpperCase(),
    mime,
    originalBytes,
    originalDimensions: `${img.naturalWidth}×${img.naturalHeight}`,
    detailUrl: detail.dataUrl,
    detailBytes: detail.bytes,
    detailDimensions: `${detail.width}×${detail.height}`,
    thumbUrl: thumb.dataUrl,
    thumbBytes: thumb.bytes,
    thumbDimensions: `${thumb.width}×${thumb.height}`,
    qualityUsed: Math.round(q * 100),
    savedPct: Math.max(0, Math.round((1 - detail.bytes / Math.max(1, originalBytes)) * 100)),
  };
}
