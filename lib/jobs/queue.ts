import { db, ProcessingJob, JobType, JobParameters } from '../db';
import { getStorage } from '../storage';
import { getProviders, ProcessedMediaResult } from '../providers';
import {
  calculateJobCreditCost,
  ALLOWED_PHOTO_MIMES,
  ALLOWED_VIDEO_MIMES,
  MAX_PHOTO_BYTES,
  MAX_VIDEO_BYTES,
} from './types';

export interface SubmitJobInput {
  userId?: string;
  type: JobType;
  fileBuffer: Buffer;
  filename: string;
  mimeType: string;
  parameters: JobParameters;
}

export interface SubmitJobResponse {
  success: boolean;
  job?: ProcessingJob;
  error?: string;
  requiredCredits?: number;
  currentBalance?: number;
}

class JobQueueService {
  /**
   * Validate parameters, file size, file type, user credits,
   * save the original file, deduct credits, and queue the job.
   */
  public async submitJob(input: SubmitJobInput): Promise<SubmitJobResponse> {
    const userId = input.userId || 'usr_demo_pixelforge';
    const user = db.getUser(userId);

    // 1. Validate File Type
    const isPhoto = input.type === 'photo_bg_remove' || input.type === 'photo_enhance';
    const isVideo = input.type === 'video_bg_remove' || input.type === 'video_enhance';

    if (isPhoto && !ALLOWED_PHOTO_MIMES.has(input.mimeType)) {
      return {
        success: false,
        error: `Invalid photo format "${input.mimeType}". Supported: JPG, PNG, WebP.`,
      };
    }

    if (isVideo && !ALLOWED_VIDEO_MIMES.has(input.mimeType)) {
      return {
        success: false,
        error: `Invalid video format "${input.mimeType}". Supported: MP4, MOV, WebM.`,
      };
    }

    // 2. Validate File Size
    const maxBytes = isPhoto ? MAX_PHOTO_BYTES : MAX_VIDEO_BYTES;
    if (input.fileBuffer.length > maxBytes) {
      const maxMb = maxBytes / (1024 * 1024);
      const actualMb = (input.fileBuffer.length / (1024 * 1024)).toFixed(1);
      return {
        success: false,
        error: `File is too large (${actualMb} MB). Maximum limit is ${maxMb} MB.`,
      };
    }

    // 3. Validate Credits
    const creditCost = calculateJobCreditCost(input.type, {
      resolution: input.parameters.resolution,
      scale: input.parameters.scale,
    });

    if (user.creditsBalance < creditCost) {
      return {
        success: false,
        error: `Insufficient credits. This operation requires ${creditCost} credits, but you have ${user.creditsBalance}.`,
        requiredCredits: creditCost,
        currentBalance: user.creditsBalance,
      };
    }

    // 4. Save original file to storage (under /originals)
    const storage = getStorage();
    const uploadRes = await storage.upload(
      input.fileBuffer,
      input.filename,
      input.mimeType,
      'originals',
    );

    const fileRecord = db.createFile({
      userId,
      originalName: input.filename,
      mimeType: input.mimeType,
      sizeBytes: input.fileBuffer.length,
      mediaType: isPhoto ? 'image' : 'video',
      storageKey: uploadRes.storageKey,
      url: uploadRes.url,
      category: 'original',
    });

    // 5. Select Provider Name
    const providers = getProviders();
    let providerName = 'PixelForge Engine';
    if (input.type === 'photo_bg_remove') providerName = providers.photoBgRemoval.name;
    else if (input.type === 'video_bg_remove') providerName = providers.videoBgRemoval.name;
    else if (input.type === 'photo_enhance') providerName = providers.photoEnhancement.name;
    else if (input.type === 'video_enhance') providerName = providers.videoEnhancement.name;

    // 6. Create Job in DB
    const job = db.createJob({
      userId,
      type: input.type,
      originalFileId: fileRecord.id,
      originalFileUrl: uploadRes.url,
      originalFileName: input.filename,
      originalFileSize: input.fileBuffer.length,
      originalMimeType: input.mimeType,
      parameters: input.parameters,
      creditCost,
      providerName,
    });

    // 7. Atomically Deduct Credits
    const deduction = db.deductCredits(
      userId,
      creditCost,
      job.id,
      `AI Processing: ${this.formatJobTitle(input.type)} (${creditCost} credits)`,
    );

    if (!deduction.success) {
      db.updateJob(job.id, {
        status: 'failed',
        errorMessage: deduction.error || 'Failed to reserve credits',
      });
      return {
        success: false,
        error: deduction.error,
      };
    }

    // 8. Trigger Async Processing Pipeline in the background (Non-blocking)
    this.runJobWorker(job.id, input.fileBuffer).catch((err) => {
      console.error(`[PixelForge Job Queue] Unhandled worker error for job ${job.id}:`, err);
    });

    return {
      success: true,
      job,
      currentBalance: deduction.balance,
      requiredCredits: creditCost,
    };
  }

  /**
   * Background worker executing the job across providers and storage
   */
  private async runJobWorker(jobId: string, inputBuffer: Buffer) {
    const job = db.getJob(jobId);
    if (!job) return;

    try {
      db.updateJob(jobId, {
        status: 'processing',
        progress: 5,
        statusMessage: 'Allocating GPU compute node...',
        startedAt: new Date().toISOString(),
      });

      const providers = getProviders();
      const storage = getStorage();
      let result: ProcessedMediaResult;

      const progressReporter = (prog: number, msg: string) => {
        db.updateJob(jobId, {
          progress: prog,
          statusMessage: msg,
        });
      };

      // ── Dispatch to matching Provider Adapter ───────────────────
      switch (job.type) {
        case 'photo_bg_remove': {
          db.updateJob(jobId, { progress: 20, statusMessage: 'Extracting alpha segmentation matte...' });
          result = await providers.photoBgRemoval.removeBackground(
            inputBuffer,
            job.originalMimeType,
            { enhanceQuality: Boolean(job.parameters.enhanceQuality) },
          );
          break;
        }

        case 'video_bg_remove': {
          result = await providers.videoBgRemoval.removeBackground(
            inputBuffer,
            job.originalMimeType,
            {
              enhanceQuality: Boolean(job.parameters.enhanceQuality),
              onProgress: progressReporter,
            },
          );
          break;
        }

        case 'photo_enhance': {
          result = await providers.photoEnhancement.enhancePhoto(
            inputBuffer,
            job.originalMimeType,
            {
              preset: job.parameters.preset || 'Human Portrait',
              scale: job.parameters.scale || '4x',
              denoise: job.parameters.denoise ?? 30,
              sharpness: job.parameters.sharpness ?? 50,
              faceRecovery: job.parameters.faceRecovery ?? true,
              faceRecoveryStrength: job.parameters.faceRecoveryStrength ?? 70,
              outputQuality: job.parameters.outputQuality ?? 90,
              onProgress: progressReporter,
            },
          );
          break;
        }

        case 'video_enhance': {
          result = await providers.videoEnhancement.enhanceVideo(
            inputBuffer,
            job.originalMimeType,
            {
              preset: job.parameters.preset || 'Human',
              resolution: job.parameters.resolution || '1080p',
              scale: job.parameters.scale || '4x',
              preserveAudio: job.parameters.preserveAudio ?? true,
              videoUrl: job.originalFileUrl.startsWith('http') ? job.originalFileUrl : undefined,
              onProgress: progressReporter,
            },
          );
          break;
        }

        default:
          throw new Error(`Unsupported job type: ${job.type}`);
      }

      // ── Upload Processed Result to Storage (under /processed) ───
      db.updateJob(jobId, { progress: 95, statusMessage: 'Saving output assets to cloud storage...' });

      const processedUpload = await storage.upload(
        result.buffer,
        result.filename || `processed_${job.originalFileName}`,
        result.mimeType,
        'processed',
      );

      const processedFile = db.createFile({
        userId: job.userId,
        originalName: result.filename || `processed_${job.originalFileName}`,
        mimeType: result.mimeType,
        sizeBytes: result.buffer.length,
        mediaType: job.originalMimeType.startsWith('image/') ? 'image' : 'video',
        storageKey: processedUpload.storageKey,
        url: processedUpload.url,
        category: 'processed',
      });

      // ── Mark Job as Completed ──────────────────────────────────
      db.updateJob(jobId, {
        status: 'completed',
        progress: 100,
        statusMessage: 'Completed successfully',
        processedFileId: processedFile.id,
        processedFileUrl: processedUpload.url,
        processedFileSize: result.buffer.length,
        completedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      console.error(`[PixelForge Job Queue] Execution failed for job ${jobId}:`, err);
      const errorMessage = err instanceof Error ? err.message : 'Processing failed due to internal error';

      // ── Mark Job as Failed ─────────────────────────────────────
      db.updateJob(jobId, {
        status: 'failed',
        progress: 100,
        statusMessage: 'Processing failed',
        errorMessage,
        completedAt: new Date().toISOString(),
      });

      // ── Auto-Refund User Credits ───────────────────────────────
      if (!job.refunded && job.creditCost > 0) {
        db.refundCredits(
          job.userId,
          job.creditCost,
          jobId,
          errorMessage,
        );
        db.updateJob(jobId, { refunded: true });
      }
    }
  }

  private formatJobTitle(type: JobType): string {
    switch (type) {
      case 'photo_bg_remove': return 'Photo Background Removal';
      case 'video_bg_remove': return 'Video Background Removal';
      case 'photo_enhance': return 'Photo AI Enhancement';
      case 'video_enhance': return 'Topaz Video Upscaling';
    }
  }
}

declare global {
  var __pixelForgeJobQueue: JobQueueService | undefined;
}

export const jobQueue = global.__pixelForgeJobQueue || (global.__pixelForgeJobQueue = new JobQueueService());
