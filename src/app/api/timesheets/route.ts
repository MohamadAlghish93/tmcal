import { NextRequest, NextResponse } from 'next/server';
import {
  createOrUpdateTimesheet,
  getTimesheetsByDateRange
} from '@/lib/db/timesheets';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const userId = searchParams.get('userId');

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Start date and end date are required' },
        { status: 400 }
      );
    }

    const timesheets = await getTimesheetsByDateRange(
      startDate,
      endDate,
      userId || undefined
    );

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
    const { key, entries } = await request.json();

    const parts = key.split('-');
    const userId = parts[0];
    const date = parts.slice(1).join('-');


    await createOrUpdateTimesheet(userId, date, entries);

    return NextResponse.json(
      { message: 'Timesheet saved successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

