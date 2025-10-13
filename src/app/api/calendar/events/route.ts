import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getCalendarEvents, parseCalendarEvents } from '@/lib/google-calendar';
import { authOptions } from '@/lib/auth';


export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    console.dir(session)

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get('date');

    if (!date) {
      return NextResponse.json(
        { error: 'Date parameter is required' },
        { status: 400 }
      );
    }

    const events = await getCalendarEvents(session.accessToken, date);
    const parsedEvents = parseCalendarEvents(events);

    return NextResponse.json({ events: parsedEvents });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch calendar events' },
      { status: 500 }
    );
  }
}
