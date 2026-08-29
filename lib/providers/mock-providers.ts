import {
  PhotoBgRemovalProvider,
  PhotoBgRemovalOptions,
  VideoBgRemovalProvider,
  VideoBgRemovalOptions,
  PhotoEnhancementProvider,
  PhotoEnhancementOptions,
  VideoEnhancementProvider,
  VideoEnhancementOptions,
  ProcessedMediaResult,
} from './types';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ── Mock Photo Background Removal Provider ─────────────────────
export class MockPhotoBgRemovalProvider implements PhotoBgRemovalProvider {
  readonly name = 'PixelForge Photo-Matting Engine (Mock)';

  async removeBackground(
    imageBuffer: Buffer,
    _mimeType: string,
    _options?: PhotoBgRemovalOptions,
  ): Promise<ProcessedMediaResult> {
    await sleep(1200);

    return {
      buffer: imageBuffer,
      mimeType: 'image/png',
      filename: 'result_bg_removed.png',
      metadata: {
        engine: 'u2net-matting-v2.4',
        mode: 'mock',
        alphaChannelGenerated: true,
      },
    };
  }
}

// ── Mock Video Background Removal Provider ─────────────────────
export class MockVideoBgRemovalProvider implements VideoBgRemovalProvider {
  readonly name = 'PixelForge Temporal-Segmenter (Mock)';

  async removeBackground(
    videoBuffer: Buffer,
    mimeType: string,
    options?: VideoBgRemovalOptions,
  ): Promise<ProcessedMediaResult> {
    const steps = [
      { progress: 15, msg: 'Demuxing video keyframes & audio stream...' },
      { progress: 35, msg: 'Running temporal subject segmentation neural net...' },
      { progress: 65, msg: 'Refining optical flow edge contours...' },
      { progress: 85, msg: 'Compositing transparent alpha channel...' },
      { progress: 95, msg: 'Encoding ProRes/WebM transparent video container...' },
    ];

    for (const step of steps) {
      await sleep(1000);
      if (options?.onProgress) {
        await options.onProgress(step.progress, step.msg);
      }
    }

    return {
      buffer: videoBuffer,
      mimeType: mimeType || 'video/mp4',
      filename: 'result_video_bg_removed.mp4',
      metadata: {
        engine: 'temporal-segmenter-v3',
        mode: 'mock',
        fpsPreserved: 30,
        audioTracksPreserved: 1,
      },
    };
  }
}

// ── Mock Photo Enhancement Provider ────────────────────────────
export class MockPhotoEnhancementProvider implements PhotoEnhancementProvider {
  readonly name = 'PixelForge SuperRes Ultra Engine (Mock)';

  async enhancePhoto(
    imageBuffer: Buffer,
    mimeType: string,
    options: PhotoEnhancementOptions,
  ): Promise<ProcessedMediaResult> {
    const steps = [
      { progress: 20, msg: `Analyzing latent feature maps (${options.preset} preset)...` },
      { progress: 45, msg: `Applying ${options.scale} generative upscaling & denoise (${options.denoise}%)...` },
      { progress: 75, msg: options.faceRecovery ? 'Recovering facial geometry & micro-textures...' : 'Sharpening high-frequency edge details...' },
      { progress: 95, msg: `Encoding output at ${options.outputQuality}% quality...` },
    ];

    for (const step of steps) {
      await sleep(800);
      if (options?.onProgress) {
        await options.onProgress(step.progress, step.msg);
      }
    }

    return {
      buffer: imageBuffer,
      mimeType: mimeType || 'image/png',
      filename: `enhanced_${options.preset.toLowerCase().replace(/\s+/g, '_')}_${options.scale}.png`,
      metadata: {
        engine: 'superres-transformer-x4',
        preset: options.preset,
        scale: options.scale,
        faceRecovery: options.faceRecovery,
        mode: 'mock',
      },
    };
  }
}

// ── Mock Video Enhancement Provider ────────────────────────────
export class MockVideoEnhancementProvider implements VideoEnhancementProvider {
  readonly name = 'PixelForge Topaz Studio Engine (Mock)';

  async enhanceVideo(
    videoBuffer: Buffer,
    mimeType: string,
    options: VideoEnhancementOptions,
  ): Promise<ProcessedMediaResult> {
    const steps = [
      { progress: 15, msg: `Initializing Topaz model pipeline for ${options.preset}...` },
      { progress: 35, msg: `Upscaling frames to ${options.resolution} with motion compensation...` },
      { progress: 60, msg: 'Applying temporal de-flicker & noise reduction matrix...' },
      { progress: 85, msg: options.preserveAudio ? 'Remuxing original stereo audio track...' : 'Generating enhanced video frames...' },
      { progress: 95, msg: `Finalizing ${options.resolution} high-bitrate video stream...` },
    ];

    for (const step of steps) {
      await sleep(1100);
      if (options?.onProgress) {
        await options.onProgress(step.progress, step.msg);
      }
    }

    return {
      buffer: videoBuffer,
      mimeType: mimeType || 'video/mp4',
      filename: `enhanced_${options.preset.toLowerCase().replace(/\s+/g, '_')}_${options.resolution}.mp4`,
      metadata: {
        engine: 'topaz-proteus-gaia-hybrid',
        preset: options.preset,
        resolution: options.resolution,
        audioPreserved: options.preserveAudio ?? true,
        mode: 'mock',
      },
    };
  }
}
