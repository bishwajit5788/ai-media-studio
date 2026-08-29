/**
 * Database Model Schemas for PixelForge AI
 *
 * Designed to mirror relational/document schemas and ready for
 * PostgreSQL/Prisma/Drizzle migrations.
 */

export type UserTier = 'free' | 'pro' | 'enterprise';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  creditsBalance: number;
  tier: UserTier;
  createdAt: string;
  updatedAt: string;
}

export type CreditTransactionType =
  | 'signup_bonus'
  | 'job_debit'
  | 'refund'
  | 'purchase'
  | 'admin_grant';

export interface CreditTransaction {
  id: string;
  userId: string;
  amount: number; // positive = credit added, negative = debit
  balanceAfter: number;
  type: CreditTransactionType;
  jobId?: string;
  description: string;
  createdAt: string;
}

export type MediaType = 'image' | 'video';

export interface UploadedFile {
  id: string;
  userId: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  mediaType: MediaType;
  storageKey: string;
  url: string;
  category: 'original' | 'processed';
  createdAt: string;
}

export type JobType =
  | 'photo_bg_remove'
  | 'video_bg_remove'
  | 'photo_enhance'
  | 'video_enhance';

export type JobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface JobParameters {
  preset?: string;
  scale?: string;
  denoise?: number;
  sharpness?: number;
  faceRecovery?: boolean;
  faceRecoveryStrength?: number;
  outputQuality?: number;
  enhanceQuality?: boolean;
  resolution?: '720p' | '1080p' | '2k' | '4k';
  preserveAudio?: boolean;
  [key: string]: unknown;
}

export interface ProcessingJob {
  id: string;
  userId: string;
  type: JobType;
  status: JobStatus;
  progress: number; // 0 to 100
  statusMessage: string;
  
  // Stored separately
  originalFileId: string;
  originalFileUrl: string;
  originalFileName: string;
  originalFileSize: number;
  originalMimeType: string;

  processedFileId?: string;
  processedFileUrl?: string;
  processedFileSize?: number;

  parameters: JobParameters;
  creditCost: number;
  refunded: boolean;
  errorMessage?: string;
  providerName: string;
  
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface DatabaseSchema {
  users: Record<string, User>;
  transactions: Record<string, CreditTransaction>;
  files: Record<string, UploadedFile>;
  jobs: Record<string, ProcessingJob>;
}
