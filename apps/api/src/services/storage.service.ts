import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { ERROR_CODES } from '@skd/shared';
import { env, resolveStorageRoot } from '../config/env';
import { AppError } from '../utils/errors';

const ALLOWED_EXTENSIONS = new Set(['.svg', '.png', '.jpg', '.jpeg', '.webp']);
const ALLOWED_MIME_TYPES: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

export interface StoredMediaAsset {
  url: string;
  filename: string;
  source: 'assets' | 'uploads';
  mimeType: string;
}

export interface StorageProvider {
  saveFiguralUpload(filename: string, buffer: Buffer): Promise<StoredMediaAsset>;
  existsByMediaUrl(mediaUrl: string): Promise<boolean>;
  readByMediaPath(relativeMediaPath: string): Promise<{ buffer: Buffer; mimeType: string } | null>;
  listFiguralAssets(): Promise<StoredMediaAsset[]>;
}

/**
 * Strips script tags, javascript: URLs, and inline event handlers from uploaded SVGs
 * to prevent stored XSS when rendered.
 */
function sanitizeSvgBuffer(buffer: Buffer): Buffer {
  let content = buffer.toString('utf8');
  if (!content.includes('<svg')) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'File SVG tidak valid (tidak memiliki elemen <svg>).');
  }
  content = content
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
  return Buffer.from(content, 'utf8');
}

function validateMagicBytes(ext: string, buffer: Buffer): boolean {
  if (ext === '.png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === '.webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (ext === '.svg') {
    return buffer.toString('utf8').includes('<svg');
  }
  return false;
}

export class LocalStorageProvider implements StorageProvider {
  private readonly rootDir: string;

  constructor(rootDir = resolveStorageRoot()) {
    this.rootDir = path.resolve(rootDir);
  }

  private resolveSafePath(relativePath: string): string | null {
    if (relativePath.includes('\0')) return null;
    const normalized = path.normalize(relativePath).replace(/^(\.\.(\/|\\|$))+/, '');
    const full = path.resolve(this.rootDir, normalized);
    if (!full.startsWith(this.rootDir + path.sep) && full !== this.rootDir) {
      return null;
    }
    return full;
  }

  async saveFiguralUpload(originalFilename: string, buffer: Buffer): Promise<StoredMediaAsset> {
    if (process.env.VERCEL) {
      throw new AppError(
        501,
        ERROR_CODES.VALIDATION_ERROR,
        'Upload file lokal dinonaktifkan di hosting serverless. Gunakan salah satu 71 aset SVG bawaan atau masukkan URL gambar eksternal (HTTPS).',
      );
    }
    if (buffer.length === 0) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'File gambar kosong.');
    }
    if (buffer.length > env.MAX_UPLOAD_SIZE_BYTES) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        `Ukuran file melebihi batas maksimal ${Math.round(env.MAX_UPLOAD_SIZE_BYTES / 1024 / 1024)} MB.`,
      );
    }

    const ext = path.extname(originalFilename).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        'Format file tidak didukung. Gunakan SVG, PNG, JPG, atau WEBP.',
      );
    }

    if (!validateMagicBytes(ext, buffer)) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        'Konten file tidak sesuai dengan ekstensi gambar yang diunggah.',
      );
    }

    const finalBuffer = ext === '.svg' ? sanitizeSvgBuffer(buffer) : buffer;
    const safeStem = path
      .basename(originalFilename, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-')
      .slice(0, 40);
    const filename = `${safeStem || 'figural'}-${crypto.randomBytes(4).toString('hex')}${ext}`;

    const uploadDir = path.join(this.rootDir, 'uploads', 'figural');
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), finalBuffer);

    return {
      url: `/media/uploads/figural/${filename}`,
      filename,
      source: 'uploads',
      mimeType: ALLOWED_MIME_TYPES[ext] ?? 'application/octet-stream',
    };
  }

  async existsByMediaUrl(mediaUrl: string): Promise<boolean> {
    if (!mediaUrl.startsWith('/media/')) return false;
    const rel = mediaUrl.slice('/media/'.length);
    if (rel.includes('..')) return false;
    const fullPath = this.resolveSafePath(rel);
    if (!fullPath) return false;
    try {
      const stat = await fs.stat(fullPath);
      return stat.isFile();
    } catch {
      return false;
    }
  }

  async readByMediaPath(
    relativeMediaPath: string,
  ): Promise<{ buffer: Buffer; mimeType: string } | null> {
    if (relativeMediaPath.includes('..')) return null;
    const fullPath = this.resolveSafePath(relativeMediaPath);
    if (!fullPath) return null;
    const ext = path.extname(fullPath).toLowerCase();
    const mimeType = ALLOWED_MIME_TYPES[ext];
    if (!mimeType) return null;

    try {
      const buffer = await fs.readFile(fullPath);
      return { buffer, mimeType };
    } catch {
      return null;
    }
  }

  async listFiguralAssets(): Promise<StoredMediaAsset[]> {
    const result: StoredMediaAsset[] = [];
    const dirs: Array<{ source: 'assets' | 'uploads'; dir: string; prefix: string }> = [
      {
        source: 'assets',
        dir: path.join(this.rootDir, 'assets', 'figural'),
        prefix: '/media/assets/figural/',
      },
      {
        source: 'assets',
        dir: path.join(this.rootDir, 'assets', 'figural', 'options'),
        prefix: '/media/assets/figural/options/',
      },
      {
        source: 'uploads',
        dir: path.join(this.rootDir, 'uploads', 'figural'),
        prefix: '/media/uploads/figural/',
      },
    ];

    for (const entry of dirs) {
      try {
        const files = await fs.readdir(entry.dir);
        for (const f of files) {
          const ext = path.extname(f).toLowerCase();
          if (!ALLOWED_EXTENSIONS.has(ext)) continue;
          result.push({
            url: `${entry.prefix}${f}`,
            filename: f,
            source: entry.source,
            mimeType: ALLOWED_MIME_TYPES[ext] ?? 'application/octet-stream',
          });
        }
      } catch {
        // Directory may not exist yet
      }
    }

    return result;
  }
}

export function createStorageProvider(customRoot?: string): StorageProvider {
  if (env.STORAGE_DRIVER === 's3') {
    if (!env.S3_BUCKET || !env.S3_ENDPOINT) {
      throw new Error('STORAGE_DRIVER=s3 memerlukan konfigurasi S3_ENDPOINT dan S3_BUCKET.');
    }
    // Fallback safeguard until S3 SDK credentials are configured
    return new LocalStorageProvider(customRoot);
  }
  return new LocalStorageProvider(customRoot);
}
