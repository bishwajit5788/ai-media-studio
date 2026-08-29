import fs from 'fs';
import path from 'path';
import { StorageCategory, StorageService, UploadResult } from './types';

export class LocalDiskStorageService implements StorageService {
  readonly name = 'LocalDiskStorage';
  private publicStorageRoot: string;

  constructor() {
    this.publicStorageRoot = path.join(process.cwd(), 'public', 'storage');
    this.ensureDirs();
  }

  private ensureDirs() {
    const originalsDir = path.join(this.publicStorageRoot, 'originals');
    const processedDir = path.join(this.publicStorageRoot, 'processed');

    if (!fs.existsSync(originalsDir)) {
      fs.mkdirSync(originalsDir, { recursive: true });
    }
    if (!fs.existsSync(processedDir)) {
      fs.mkdirSync(processedDir, { recursive: true });
    }
  }

  public async upload(
    buffer: Buffer | Uint8Array,
    filename: string,
    mimeType: string,
    category: StorageCategory,
  ): Promise<UploadResult> {
    this.ensureDirs();

    const ext = path.extname(filename) || this.mimeToExt(mimeType);
    const safeBaseName = path
      .basename(filename, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .substring(0, 30);
    
    const uniqueKey = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}_${safeBaseName}${ext}`;
    const targetDir = path.join(this.publicStorageRoot, category);
    const filePath = path.join(targetDir, uniqueKey);

    const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
    await fs.promises.writeFile(filePath, buf);

    const url = `/storage/${category}/${uniqueKey}`;

    return {
      storageKey: uniqueKey,
      url,
      sizeBytes: buf.length,
      mimeType,
    };
  }

  public getPublicUrl(storageKey: string, category: StorageCategory): string {
    return `/storage/${category}/${storageKey}`;
  }

  public async read(storageKey: string, category: StorageCategory): Promise<Buffer> {
    const filePath = path.join(this.publicStorageRoot, category, storageKey);
    return await fs.promises.readFile(filePath);
  }

  public async exists(storageKey: string, category: StorageCategory): Promise<boolean> {
    const filePath = path.join(this.publicStorageRoot, category, storageKey);
    return fs.existsSync(filePath);
  }

  public async delete(storageKey: string, category: StorageCategory): Promise<boolean> {
    try {
      const filePath = path.join(this.publicStorageRoot, category, storageKey);
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  private mimeToExt(mime: string): string {
    const map: Record<string, string> = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/webp': '.webp',
      'video/mp4': '.mp4',
      'video/quicktime': '.mov',
      'video/webm': '.webm',
    };
    return map[mime] || '.bin';
  }
}
