import clientPromise from '../mongodb';
import { Timesheet } from './models';
import { ObjectId } from 'mongodb';

export interface TimesheetWithReview extends Timesheet {
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  reviewedBy?: ObjectId;
  reviewedAt?: Date;
  reviewComment?: string;
}

// export async function createOrUpdateTimesheet(
//   userId: string,
//   date: string,
//   entries: any[]
// ) {
//
//   try {
//     const client = await clientPromise;
//     const db = client.db('timesheet_db');
//
//     const totalHours = entries.reduce((sum, entry) => {
//       return sum + entry.hours.reduce((s: number, h: number) => s + h, 0);
//     }, 0);
//
//
//     const timesheet: Omit<Timesheet, '_id'> = {
//       userId: new ObjectId(userId),
//       date,
//       entries,
//       totalHours,
//       createdAt: new Date(),
//       updatedAt: new Date()
//     };
//
//     const result = await db.collection('timesheets').updateOne(
//       { userId: new ObjectId(userId), date },
//       {
//         $set: {
//           entries,
//           totalHours,
//           updatedAt: new Date()
//         },
//         $setOnInsert: {
//           userId: new ObjectId(userId),
//           date,
//           createdAt: new Date()
//         }
//       },
//       { upsert: true }
//     );
//
//     return result;
//   } catch (error) {
//     console.error('Error updating timesheet:', error);
//
//     // You can rethrow or return a structured error object
//     throw new Error(
//       `Failed to update timesheet: ${error instanceof Error ? error.message : String(error)}`
//     );
//   }
//
// }

export async function createOrUpdateTimesheet(
  userId: string,
  date: string,
  entries: any[]
) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');

  // Check if timesheet is already reviewed
  const existing = await db.collection('timesheets').findOne({
    userId: new ObjectId(userId),
    date
  });

  if (existing && ['approved', 'rejected'].includes(existing.status)) {
    throw new Error('Cannot edit reviewed timesheet');
  }

  const totalHours = entries.reduce((sum, entry) => {
    return sum + entry.hours.reduce((s: number, h: number) => s + h, 0);
  }, 0);

  const result = await db.collection('timesheets').updateOne(
    { userId: new ObjectId(userId), date },
    {
      $set: {
        entries,
        totalHours,
        status: 'draft',
        updatedAt: new Date(),
      },
      $setOnInsert: {
        userId: new ObjectId(userId),
        date,
        createdAt: new Date()
      }
    },
    { upsert: true }
  );

  return result;
}

export async function submitTimesheetForReview(userId: string, date: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');


  console.log(await db.collection('timesheets').find({ userId: new ObjectId(userId), date, status: 'draft' }).toArray());


  const result = await db.collection('timesheets').updateOne(
    { userId: new ObjectId(userId), date, status: 'draft' },
    {
      $set: {
        status: 'submitted',
        submittedAt: new Date()
      }
    }
  );

  console.dir(result)

  return result;
}

export async function reviewTimesheet(
  timesheetId: string,
  supervisorId: string,
  status: 'approved' | 'rejected',
  comment?: string
) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');

  const result = await db.collection('timesheets').updateOne(
    { _id: new ObjectId(timesheetId) },
    {
      $set: {
        status,
        reviewedBy: new ObjectId(supervisorId),
        reviewedAt: new Date(),
        reviewComment: comment || ''
      }
    }
  );

  return result;
}

export async function getTimesheetsForReview(supervisorId?: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');

  const timesheets = await db.collection('timesheets')
    .find({ status: 'submitted' })
    .toArray();

  return timesheets;
}

export async function getTimesheetsByDateRange(
  startDate: string,
  endDate: string,
  userId?: string
) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');

  const query: any = {
    date: { $gte: startDate, $lte: endDate }
  };

  if (userId) {
    query.userId = new ObjectId(userId);
  }

  const timesheets = await db.collection('timesheets')
    .find(query)
    .toArray();

  return timesheets as Timesheet[];
}

export async function getTimesheetByUserAndDate(userId: string, date: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');

  const timesheet = await db.collection('timesheets').findOne({
    userId: new ObjectId(userId),
    date
  });

  return timesheet as Timesheet | null;
}

export async function getTimesheetsByMonth(year: number, month: number, userId?: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

  return getTimesheetsByDateRange(startDate, endDate, userId);
}

export async function deleteTimesheet(userId: string, date: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');

  const result = await db.collection('timesheets').deleteOne({
    userId: new ObjectId(userId),
    date
  });

  return result;
}

