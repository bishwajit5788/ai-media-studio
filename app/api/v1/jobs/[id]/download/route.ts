import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getStorage } from '@/lib/storage';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const job = db.getJob(id);

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const searchParams = req.nextUrl.searchParams;
    const target = searchParams.get('target') || 'processed'; // 'processed' | 'original'

    const storage = getStorage();
    let fileKey: string | undefined;
    let category: 'originals' | 'processed' = 'processed';
    let mimeType = 'application/octet-stream';
    let downloadFilename = `pixelforge_${id}.bin`;

    if (target === 'original') {
      const origFile = db.getFile(job.originalFileId);
      fileKey = origFile?.storageKey;
      category = 'originals';
      mimeType = job.originalMimeType;
      downloadFilename = `original_${job.originalFileName}`;
    } else {
      if (job.status !== 'completed' || !job.processedFileId) {
        return NextResponse.json(
          { error: `Job has not completed yet (current status: ${job.status})` },
          { status: 400 },
        );
      }
      const procFile = db.getFile(job.processedFileId);
      fileKey = procFile?.storageKey;
      category = 'processed';
      mimeType = procFile?.mimeType || (job.type.includes('photo') ? 'image/png' : 'video/mp4');
      downloadFilename = procFile?.originalName || `pixelforge_processed_${id}.${mimeType.includes('image') ? 'png' : 'mp4'}`;
    }

    if (!fileKey) {
      return NextResponse.json({ error: 'File record missing' }, { status: 404 });
    }

    const buffer = await storage.read(fileKey, category);
    const body = new Uint8Array(buffer);

    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${downloadFilename}"`,
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('[API Job Download Error]:', error);
    return NextResponse.json({ error: 'Failed to download file' }, { status: 500 });
  }
}
