import { NextRequest, NextResponse } from 'next/server';
import { jobQueue } from '@/lib/jobs';
import { DEFAULT_DEMO_USER_ID } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = (formData.get('file') || formData.get('video')) as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No video file uploaded' },
        { status: 400 },
      );
    }

    const preset = (formData.get('preset') as string) || 'Human';
    const resolution = (formData.get('resolution') as '720p' | '1080p' | '2k' | '4k') || '1080p';
    const scale = (formData.get('scale') as string) || '4x';
    const preserveAudio = formData.get('preserveAudio') !== 'false';

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await jobQueue.submitJob({
      userId: DEFAULT_DEMO_USER_ID,
      type: 'video_enhance',
      fileBuffer: buffer,
      filename: file.name || 'video.mp4',
      mimeType: file.type || 'video/mp4',
      parameters: {
        preset,
        resolution,
        scale,
        preserveAudio,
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
    console.error('[API Video Enhance Error]:', error);
    const msg = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 },
    );
  }
}
