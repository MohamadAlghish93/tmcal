import clientPromise from '../mongodb';
import { Project } from './models';
import { ObjectId } from 'mongodb';

export async function createProject(projectData: Omit<Project, '_id' | 'createdAt'>) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const project: Omit<Project, '_id'> = {
    ...projectData,
    isActive: true,
    createdAt: new Date()
  };
  
  const result = await db.collection('projects').insertOne(project);
  return result;
}

export async function getAllProjects() {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const projects = await db.collection('projects')
    .find({ isActive: true })
    .toArray();
  
  return projects as Project[];
}

export async function getProjectById(id: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const project = await db.collection('projects').findOne({ 
    _id: new ObjectId(id),
    isActive: true 
  });
  
  return project as Project | null;
}

export async function updateProject(id: string, updates: Partial<Project>) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const result = await db.collection('projects').updateOne(
    { _id: new ObjectId(id) },
    { $set: updates }
  );
  
  return result;
}

export async function deleteProject(id: string) {
  const client = await clientPromise;
  const db = client.db('timesheet_db');
  
  const result = await db.collection('projects').updateOne(
    { _id: new ObjectId(id) },
    { $set: { isActive: false } }
  );
  
  return result;
}
