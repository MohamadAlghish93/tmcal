import { NextRequest, NextResponse } from 'next/server';
import { getTimesheetsByMonth } from '@/lib/db/timesheets';
import { getAllUsers } from '@/lib/db/users';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const year = parseInt(searchParams.get('year') || '');
    const month = parseInt(searchParams.get('month') || '');
    const userId = searchParams.get('userId');
    
    if (!year || !month) {
      return NextResponse.json(
        { error: 'Year and month are required' },
        { status: 400 }
      );
    }
    
    const timesheets = await getTimesheetsByMonth(year, month, userId || undefined);
    const users = await getAllUsers();
    
    const report: any = {};
    
    timesheets.forEach((timesheet: any) => {
      const user = users.find(u => u._id.toString() === timesheet.userId.toString());
      
      timesheet.entries.forEach((entry: any) => {
        const projectKey = entry.projectName;
        
        if (!report[projectKey]) {
          report[projectKey] = { 
            total: 0, 
            subtypes: {}, 
            users: {},
            projectId: entry.projectId 
          };
        }
        
        entry.subtypes.forEach((subtype: string, idx: number) => {
          const hours = entry.hours[idx];
          report[projectKey].total += hours;
          report[projectKey].subtypes[subtype] = 
            (report[projectKey].subtypes[subtype] || 0) + hours;
          
          if (user) {
            if (!report[projectKey].users[user.name]) {
              report[projectKey].users[user.name] = 0;
            }
            report[projectKey].users[user.name] += hours;
          }
        });
      });
    });
    
    return NextResponse.json({ report });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
