import { NextRequest, NextResponse } from 'next/server';
import { getAllProjects, createProject } from '@/lib/db/projects';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const projects = await getAllProjects();
    
    return NextResponse.json({ projects });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, subtypes, userId } = await request.json();
    
    await createProject({
      name,
      subtypes,
      createdBy: new ObjectId(userId),
      isActive: true
    });
    
    return NextResponse.json(
      { message: 'Project created successfully' },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
