import clientPromise from '../mongodb';
import { User } from './models';
import { ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';

export async function createUser(userData: Omit<User, '_id' | 'createdAt'>) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  
  const user: Omit<User, '_id'> = {
    ...userData,
    password: hashedPassword,
    createdAt: new Date()
  };
  
  const result = await db.collection('users').insertOne(user);
  return result;
}

export async function getUserByEmail(email: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const user = await db.collection('users').findOne({ email });
  return user as User | null;
}

export async function getUserById(id: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
  return user as User | null;
}

export async function getAllUsers() {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const users = await db.collection('users')
    .find({})
    .project({ password: 0 })
    .toArray();
  
  return users as User[];
}

export async function verifyPassword(password: string, hashedPassword: string) {
  return bcrypt.compare(password, hashedPassword);
}
