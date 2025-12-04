import { NextRequest, NextResponse } from 'next/server';
import { loadData, saveData } from '@/lib/data';
import { AppData } from '@/types';

export async function GET() {
  try {
    const data = loadData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to load data' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data: AppData = await request.json();
    saveData(data);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to save data' },
      { status: 500 }
    );
  }
}

