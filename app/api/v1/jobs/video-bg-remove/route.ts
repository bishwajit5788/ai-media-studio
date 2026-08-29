import { NextRequest, NextResponse } from 'next/server';
import { jobQueue } from '@/lib/jobs';
import { DEFAULT_DEMO_USER_ID } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = (formData.get('file') || formData.get('video')) as File | null;
    const enhanceQuality = formData.get('enhanceQuality') === 'true';

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No video file uploaded' },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await jobQueue.submitJob({
      userId: DEFAULT_DEMO_USER_ID,
      type: 'video_bg_remove',
      fileBuffer: buffer,
      filename: file.name || 'video.mp4',
      mimeType: file.type || 'video/mp4',
      parameters: {
        enhanceQuality,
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
    console.error('[API Video BG Remove Error]:', error);
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 },
    );
  }
}
