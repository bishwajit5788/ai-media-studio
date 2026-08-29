import type { PhotoBgRemovalProvider, PhotoBgRemovalOptions, ProcessedMediaResult } from './types';

/**
 * Mock background removal provider for photos.
 */
export class MockBgRemovalProvider implements PhotoBgRemovalProvider {
  readonly name = 'Mock Photo Matting';

  async removeBackground(
    imageBuffer: Buffer,
    _mimeType: string,
    _options?: PhotoBgRemovalOptions,
  ): Promise<ProcessedMediaResult> {
    await new Promise((resolve) => setTimeout(resolve, 1200));

    return {
      buffer: imageBuffer,
      mimeType: 'image/png',
      filename: 'result.png',
    };
  }
}
