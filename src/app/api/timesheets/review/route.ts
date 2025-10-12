import { NextRequest, NextResponse } from 'next/server';
import { reviewTimesheet, getTimesheetsForReview } from '@/lib/db/timesheets';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const supervisorId = searchParams.get('supervisorId');

    const timesheets = await getTimesheetsForReview(supervisorId || undefined);

    return NextResponse.json({ timesheets });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { timesheetId, supervisorId, status, comment } = await request.json();


    await reviewTimesheet(timesheetId, supervisorId, status, comment);

    return NextResponse.json(
      { message: 'Timesheet reviewed successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
