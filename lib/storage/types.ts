export type StorageCategory = 'originals' | 'processed';

export interface UploadResult {
  storageKey: string;
  url: string;
  sizeBytes: number;
  mimeType: string;
}

export interface StorageService {
  readonly name: string;

  upload(
    buffer: Buffer | Uint8Array,
    filename: string,
    mimeType: string,
    category: StorageCategory,
  ): Promise<UploadResult>;

  getPublicUrl(storageKey: string, category: StorageCategory): string;

  read(storageKey: string, category: StorageCategory): Promise<Buffer>;

  exists(storageKey: string, category: StorageCategory): Promise<boolean>;

  delete(storageKey: string, category: StorageCategory): Promise<boolean>;
}
