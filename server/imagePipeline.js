// ============================================================================
// Production Server-Side Image Optimization & Cloudflare R2 / S3 Pipeline
// Dependencies: npm i sharp multer @aws-sdk/client-s3
//
// Pipeline:
//   Raw Multi-MB Upload (memory buffer ONLY — never saved to disk)
//     → Sharp auto-orient (.rotate()) + strip ALL EXIF metadata (default)
//     → Resize detail (max 1000px wide) → WebP q78 (~35–80 KB)
//     → Resize thumbnail (max 400px wide) → WebP q75 (~10–25 KB)
//     → Upload ONLY compressed buffers to Cloudflare R2 (zero egress fees!)
//     → Return public CDN URLs & byte savings
// ============================================================================

import crypto from 'node:crypto';
import sharp from 'sharp';
import multer from 'multer';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

// Keep uploads in RAM (max 15 MB) so raw originals NEVER touch server disk
export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  },
});

// Cloudflare R2 client (S3-compatible, $0 egress fee — or swap endpoint for AWS S3 / Backblaze B2)
const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
});

const BUCKET = process.env.R2_BUCKET_NAME || 'vre-product-media';
const CDN_BASE = (process.env.CDN_PUBLIC_URL || 'https://media.vishalrajasthan.in').replace(/\/$/, '');

/**
 * Compress a raw image buffer into detail (1000px) & thumbnail (400px) WebP/AVIF.
 * Strips all EXIF/ICC/GPS metadata automatically by omitting `.withMetadata()`.
 */
export async function optimizeImageBuffer(rawBuffer, { format = 'webp', quality = 78 } = {}) {
  const originalBytes = rawBuffer.byteLength;

  const makePipeline = (maxWidth, q) => {
    let img = sharp(rawBuffer, { failOn: 'none' })
      .rotate() // respects EXIF orientation before stripping EXIF tags
      .resize({ width: maxWidth, withoutEnlargement: true, fit: 'inside' });

    if (format === 'avif') {
      return img.avif({ quality: Math.max(45, q - 20), effort: 4 });
    }
    return img.webp({ quality: q, effort: 5, smartSubsample: true });
  };

  const [detailRes, thumbRes] = await Promise.all([
    makePipeline(1000, quality).toBuffer({ resolveWithObject: true }),
    makePipeline(400, Math.max(68, quality - 4)).toBuffer({ resolveWithObject: true }),
  ]);

  return {
    format,
    ext: format === 'avif' ? 'avif' : 'webp',
    mime: format === 'avif' ? 'image/avif' : 'image/webp',
    originalBytes,
    detail: {
      buffer: detailRes.data,
      width: detailRes.info.width,
      height: detailRes.info.height,
      bytes: detailRes.data.byteLength,
    },
    thumb: {
      buffer: thumbRes.data,
      width: thumbRes.info.width,
      height: thumbRes.info.height,
      bytes: thumbRes.data.byteLength,
    },
    savedPct: Math.max(0, Math.round((1 - detailRes.data.byteLength / originalBytes) * 100)),
  };
}

/**
 * Express route handler: POST /api/admin/products/:productId/images
 */
export async function handleProductImageUpload(req, res) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

    const { productId } = req.params;
    const format = req.query.format === 'avif' ? 'avif' : 'webp';
    const result = await optimizeImageBuffer(req.file.buffer, { format, quality: 78 });

    // Free raw buffer reference immediately after compression
    req.file.buffer = null;

    const hash = crypto.randomBytes(8).toString('hex');
    const detailKey = `products/${productId}/${hash}-1000.${result.ext}`;
    const thumbKey = `products/${productId}/${hash}-400.${result.ext}`;

    // Immutable 1-year CDN cache headers
    const common = {
      Bucket: BUCKET,
      ContentType: result.mime,
      CacheControl: 'public, max-age=31536000, immutable',
    };

    await Promise.all([
      r2.send(new PutObjectCommand({ ...common, Key: detailKey, Body: result.detail.buffer })),
      r2.send(new PutObjectCommand({ ...common, Key: thumbKey, Body: result.thumb.buffer })),
    ]);

    return res.status(201).json({
      detailUrl: `${CDN_BASE}/${detailKey}`,
      thumbUrl: `${CDN_BASE}/${thumbKey}`,
      format: result.format,
      width: result.detail.width,
      height: result.detail.height,
      originalBytes: result.originalBytes,
      detailBytes: result.detail.bytes,
      thumbBytes: result.thumb.bytes,
      savedPct: result.savedPct,
    });
  } catch (err) {
    console.error('Image optimization failed:', err);
    return res.status(500).json({ error: 'Failed to optimize and upload image' });
  }
}

export async function deleteCompressedPair(detailKey, thumbKey) {
  await Promise.allSettled([
    r2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: detailKey })),
    r2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: thumbKey })),
  ]);
}
