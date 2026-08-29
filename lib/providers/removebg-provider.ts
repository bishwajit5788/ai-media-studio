import {
  PhotoBgRemovalProvider,
  PhotoBgRemovalOptions,
  ProcessedMediaResult,
} from './types';

export class RemoveBgProvider implements PhotoBgRemovalProvider {
  readonly name = 'Remove.bg Production API';
  private readonly apiKey: string;
  private readonly endpoint = 'https://api.remove.bg/v1.0/removebg';

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('RemoveBgProvider requires a valid API key');
    }
    this.apiKey = apiKey;
  }

  async removeBackground(
    imageBuffer: Buffer,
    mimeType: string,
    _options?: PhotoBgRemovalOptions,
  ): Promise<ProcessedMediaResult> {
    const bytes = new Uint8Array(imageBuffer);
    const blob = new Blob([bytes], { type: mimeType });
    const formData = new FormData();
    formData.append('image_file', blob, `image.${this.mimeTypeToExt(mimeType)}`);
    formData.append('size', 'auto');
    formData.append('format', 'png');

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'X-Api-Key': this.apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = `Remove.bg API error: ${response.status}`;
      try {
        const errorBody = await response.json();
        if (errorBody?.errors?.[0]?.title) {
          errorMessage = `Remove.bg: ${errorBody.errors[0].title}`;
        }
      } catch {
        // Fallback
      }
      throw new Error(errorMessage);
    }

    const arrayBuffer = await response.arrayBuffer();
    return {
      buffer: Buffer.from(arrayBuffer),
      mimeType: 'image/png',
      filename: 'removebg_result.png',
      metadata: {
        provider: 'remove.bg',
      },
    };
  }

  private mimeTypeToExt(mimeType: string): string {
    const map: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/webp': 'webp',
    };
    return map[mimeType] || 'png';
  }
}
