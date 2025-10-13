import { google } from 'googleapis';

export async function getGoogleCalendarClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.NEXTAUTH_URL + '/api/auth/callback/google'
  );

  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  return google.calendar({ version: 'v3', auth: oauth2Client });
}

export async function getCalendarEvents(accessToken: string, date: string) {
  try {
    const calendar = await getGoogleCalendarClient(accessToken);

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: startOfDay.toISOString(),
      timeMax: endOfDay.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
    });

    return response.data.items || [];
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    throw error;
  }
}

export function calculateMeetingDuration(start: string, end: string): number {
  const startTime = new Date(start);
  const endTime = new Date(end);
  const durationMs = endTime.getTime() - startTime.getTime();
  return Math.round((durationMs / (1000 * 60 * 60)) * 2) / 2; // Round to nearest 0.5 hour
}

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: string;
  end: string;
  duration: number;
  attendees?: string[];
  location?: string;
}

export function parseCalendarEvents(events: any[]): CalendarEvent[] {
  return events.map(event => ({
    id: event.id,
    summary: event.summary || 'Untitled Meeting',
    description: event.description || '',
    start: event.start.dateTime || event.start.date,
    end: event.end.dateTime || event.end.date,
    duration: calculateMeetingDuration(
      event.start.dateTime || event.start.date,
      event.end.dateTime || event.end.date
    ),
    attendees: event.attendees?.map((a: any) => a.email) || [],
    location: event.location || ''
  }));
}
