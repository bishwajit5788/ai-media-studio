import { JobType } from '../db/types';

export const CREDIT_PRICING: Record<JobType, number> = {
  photo_bg_remove: 2,
  photo_enhance: 3,
  video_bg_remove: 10,
  video_enhance: 15, // base (720p), 1080p is calculated with multiplier
};

export function calculateJobCreditCost(
  type: JobType,
  options?: { resolution?: string; scale?: string },
): number {
  if (type === 'video_enhance') {
    if (options?.resolution === '1080p') return 25;
    if (options?.resolution === '2k' || options?.resolution === '4k') return 45;
    return 15; // 720p
  }
  if (type === 'photo_enhance') {
    if (options?.scale === '8x' || options?.scale === '10x') return 5;
    return 3;
  }
  return CREDIT_PRICING[type] || 2;
}

export const MAX_PHOTO_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

export const ALLOWED_PHOTO_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/quicktime',
  'video/webm',
]);
