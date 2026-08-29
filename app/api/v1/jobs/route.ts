import { NextRequest, NextResponse } from 'next/server';
import { db, DEFAULT_DEMO_USER_ID } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    let jobs = db.listJobs(DEFAULT_DEMO_USER_ID);

    if (type) {
      jobs = jobs.filter((j) => j.type === type);
    }
    if (status) {
      jobs = jobs.filter((j) => j.status === status);
    }

    return NextResponse.json({
      success: true,
      jobs: jobs.slice(0, limit),
      total: jobs.length,
    });
  } catch (error) {
    console.error('[API List Jobs Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to list processing jobs' },
      { status: 500 },
    );
  }
}
