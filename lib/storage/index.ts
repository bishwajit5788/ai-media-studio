import { StorageService } from './types';
import { LocalDiskStorageService } from './local-storage';

export * from './types';

let cachedStorage: StorageService | null = null;

export function getStorage(): StorageService {
  if (cachedStorage) return cachedStorage;
  // Easily extendable with S3/R2/GCS when cloud credentials are provided in .env
  cachedStorage = new LocalDiskStorageService();
  return cachedStorage;
}
