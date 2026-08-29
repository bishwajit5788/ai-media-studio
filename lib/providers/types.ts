/**
 * Provider Adapter Interfaces for PixelForge AI
 *
 * Pluggable architecture for Photo BG Removal, Video BG Removal,
 * Photo Enhancement, and Video Enhancement.
 */

export interface ProcessedMediaResult {
  buffer: Buffer;
  mimeType: string;
  filename: string;
  metadata?: Record<string, unknown>;
}

// ── Photo Background Removal ──────────────────────────────────
export interface PhotoBgRemovalOptions {
  enhanceQuality?: boolean;
}

export interface PhotoBgRemovalProvider {
  readonly name: string;
  removeBackground(
    imageBuffer: Buffer,
    mimeType: string,
    options?: PhotoBgRemovalOptions,
  ): Promise<ProcessedMediaResult>;
}

// ── Video Background Removal ──────────────────────────────────
export interface VideoBgRemovalOptions {
  enhanceQuality?: boolean;
  onProgress?: (progress: number, message: string) => Promise<void> | void;
}

export interface VideoBgRemovalProvider {
  readonly name: string;
  removeBackground(
    videoBuffer: Buffer,
    mimeType: string,
    options?: VideoBgRemovalOptions,
  ): Promise<ProcessedMediaResult>;
}

// ── Photo Enhancement ─────────────────────────────────────────
export interface PhotoEnhancementOptions {
  preset: string; // Human Portrait, Product, Anime, Cartoon, Landscape, Old Photo, Low Light, Cinematic, Sci-Fi
  scale: string; // 2x, 4x, 6x, 8x, 10x
  denoise: number; // 0-100
  sharpness: number; // 0-100
  faceRecovery: boolean;
  faceRecoveryStrength?: number; // 0-100
  outputQuality: number; // 0-100
  onProgress?: (progress: number, message: string) => Promise<void> | void;
}

export interface PhotoEnhancementProvider {
  readonly name: string;
  enhancePhoto(
    imageBuffer: Buffer,
    mimeType: string,
    options: PhotoEnhancementOptions,
  ): Promise<ProcessedMediaResult>;
}

// ── Video Enhancement ─────────────────────────────────────────
export interface VideoEnhancementOptions {
  preset: string; // Human, Product, Anime, Cartoon, Old Footage, Low Light, Cinematic
  resolution: '720p' | '1080p' | '2k' | '4k';
  scale?: string;
  preserveAudio?: boolean;
  videoUrl?: string;
  onProgress?: (progress: number, message: string) => Promise<void> | void;
}

export interface VideoEnhancementProvider {
  readonly name: string;
  enhanceVideo(
    videoBuffer: Buffer,
    mimeType: string,
    options: VideoEnhancementOptions,
  ): Promise<ProcessedMediaResult>;
}

// ── Master Provider Config ────────────────────────────────────
export interface ProviderConfig {
  photoBgRemoval: PhotoBgRemovalProvider;
  videoBgRemoval: VideoBgRemovalProvider;
  photoEnhancement: PhotoEnhancementProvider;
  videoEnhancement: VideoEnhancementProvider;
}
