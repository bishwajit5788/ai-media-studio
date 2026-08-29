import { NextRequest } from 'next/server';
import { getProviders } from '@/lib/providers';

/** Allowed MIME types for photo background removal. */
const ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

/** Maximum file size: 25 MB. */
const MAX_FILE_SIZE = 25 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    // ── Parse multipart form data ──────────────────────────
    const formData = await request.formData();
    const file = (formData.get('image') || formData.get('file')) as File | null;

    if (!file) {
      return Response.json(
        { error: 'No image file provided. Send a file with field name "image" or "file".' },
        { status: 400 },
      );
    }

    // ── Validate file type ─────────────────────────────────
    if (!ALLOWED_TYPES.has(file.type)) {
      return Response.json(
        {
          error: `Unsupported file type: ${file.type}. Allowed: PNG, JPG, JPEG, WebP.`,
        },
        { status: 400 },
      );
    }

    // ── Validate file size ─────────────────────────────────
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      return Response.json(
        {
          error: `File too large (${sizeMB}MB). Maximum allowed: 25MB.`,
        },
        { status: 400 },
      );
    }

    // ── Process with the active provider ───────────────────
    const arrayBuffer = await file.arrayBuffer();
    const imageBuffer = Buffer.from(arrayBuffer);

    const providers = getProviders();
    const result = await providers.photoBgRemoval.removeBackground(
      imageBuffer,
      file.type,
    );

    // ── Return the transparent PNG ─────────────────────────
    const body = new Uint8Array(result.buffer);

    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': result.mimeType,
        'Content-Disposition': 'inline; filename="result.png"',
        'X-Provider': providers.photoBgRemoval.name,
      },
    });
  } catch (error) {
    console.error('[PixelForge] BG removal error:', error);

    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred';

    return Response.json(
      { error: message },
      { status: 500 },
    );
  }
}
