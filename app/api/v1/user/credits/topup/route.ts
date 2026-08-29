import { NextRequest, NextResponse } from 'next/server';
import { db, DEFAULT_DEMO_USER_ID } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    let amount = 50;
    try {
      const body = await req.json();
      if (body?.amount && typeof body.amount === 'number' && body.amount > 0) {
        amount = body.amount;
      }
    } catch {
      // default 50
    }

    const res = db.addCredits(DEFAULT_DEMO_USER_ID, amount, `Free studio top-up (+${amount} credits)`);
    const user = db.getUser(DEFAULT_DEMO_USER_ID);

    return NextResponse.json({
      success: true,
      added: amount,
      newBalance: user.creditsBalance,
      message: `Successfully added ${amount} credits!`,
    });
  } catch (error) {
    console.error('[API Topup Error]:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add credits' },
      { status: 500 },
    );
  }
}
