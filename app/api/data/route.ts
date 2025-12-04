import { NextRequest, NextResponse } from 'next/server';
import { loadData, saveData, convertBetreuerToStored } from '@/lib/data';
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
    const data: any = await request.json();
    // Bereinige Betreuer-Daten (entferne UI-Felder falls vorhanden)
    const cleanedBetreuer = (data.betreuer || []).map((b: any) => ({
      name: b.name,
      sitzplaetze: b.sitzplaetze,
      wie_oft_gefahren: b.wie_oft_gefahren,
    }));
    const cleanedData: AppData = {
      betreuer: cleanedBetreuer,
      jugendliche: data.jugendliche ?? 0,
      mtf_anzahl: data.mtf_anzahl ?? 1,
    };
    saveData(cleanedData);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to save data' },
      { status: 500 }
    );
  }
}

