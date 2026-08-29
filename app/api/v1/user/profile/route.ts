import { NextResponse } from 'next/server';
import { db, DEFAULT_DEMO_USER_ID } from '@/lib/db';

export async function GET() {
  try {
    const user = db.getUser(DEFAULT_DEMO_USER_ID);
    const recentTransactions = db.listTransactions(DEFAULT_DEMO_USER_ID).slice(0, 5);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        creditsBalance: user.creditsBalance,
        tier: user.tier,
      },
      recentTransactions,
    });
  } catch (error) {
    console.error('[API User Profile Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user profile' },
      { status: 500 },
    );
  }
}
