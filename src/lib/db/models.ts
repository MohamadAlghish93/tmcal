import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  createdAt: Date;
}

export interface Project {
  _id?: ObjectId;
  name: string;
  subtypes: string[];
  createdBy: ObjectId;
  createdAt: Date;
  isActive: boolean;
}

export interface TimesheetEntry {
  projectId: ObjectId;
  projectName: string;
  subtypes: string[];
  hours: number[];
}

export interface Timesheet {
  _id?: ObjectId;
  userId: ObjectId;
  date: string; // YYYY-MM-DD format
  entries: TimesheetEntry[];
  totalHours: number;
  createdAt: Date;
  updatedAt: Date;
}

