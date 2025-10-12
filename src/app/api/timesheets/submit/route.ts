import { NextRequest, NextResponse } from 'next/server';
import { submitTimesheetForReview } from '@/lib/db/timesheets';

export async function POST(request: NextRequest) {
  try {
    const { userId, date } = await request.json();

    await submitTimesheetForReview(userId, date);

    return NextResponse.json(
      { message: 'Timesheet submitted for review' },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
