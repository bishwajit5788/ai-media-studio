import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const job = db.getJob(id);

    if (!job) {
      return NextResponse.json(
        { success: false, error: `Job with ID "${id}" not found` },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      job,
    });
  } catch (error) {
    console.error('[API Get Job Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve job details' },
      { status: 500 },
    );
  }
}
