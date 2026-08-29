import { NextRequest, NextResponse } from 'next/server';
import { jobQueue } from '@/lib/jobs';
import { DEFAULT_DEMO_USER_ID } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = (formData.get('file') || formData.get('image')) as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No image file uploaded' },
        { status: 400 },
      );
    }

    const preset = (formData.get('preset') as string) || 'Human Portrait';
    const scale = (formData.get('scale') as string) || '4x';
    const denoise = parseInt((formData.get('denoise') as string) || '30', 10);
    const sharpness = parseInt((formData.get('sharpness') as string) || '50', 10);
    const faceRecovery = formData.get('faceRecovery') === 'true' || formData.get('faceRecovery') === '1';
    const faceRecoveryStrength = parseInt((formData.get('faceRecoveryStrength') as string) || '70', 10);
    const outputQuality = parseInt((formData.get('outputQuality') as string) || '90', 10);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await jobQueue.submitJob({
      userId: DEFAULT_DEMO_USER_ID,
      type: 'photo_enhance',
      fileBuffer: buffer,
      filename: file.name || 'photo.png',
      mimeType: file.type || 'image/png',
      parameters: {
        preset,
        scale,
        denoise,
        sharpness,
        faceRecovery,
        faceRecoveryStrength,
        outputQuality,
      },
    });

    if (!result.success) {
      const status = result.error?.includes('Insufficient credits') ? 402 : 400;
      return NextResponse.json(result, { status });
    }

    return NextResponse.json({
      success: true,
      job: result.job,
      currentBalance: result.currentBalance,
      requiredCredits: result.requiredCredits,
    });
  } catch (error: unknown) {
    console.error('[API Photo Enhance Error]:', error);
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 },
    );
  }
}
