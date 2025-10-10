import { NextRequest, NextResponse } from 'next/server';
import { getAllUsers } from '@/lib/db/users';

export async function GET(request: NextRequest) {
  try {
    const users = await getAllUsers();
    
    return NextResponse.json({ users });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
