import { NextRequest, NextResponse } from 'next/server';
import { berechneMinimaleAutos } from '@/lib/calculations';
import { AppData, Betreuer, Fahrzeug } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jugendliche, betreuer, fahrzeuge } = body as {
      jugendliche: number;
      betreuer: Betreuer[];
      fahrzeuge: Fahrzeug[];
    };

    const ergebnis = berechneMinimaleAutos(jugendliche, fahrzeuge, betreuer);

    if (!ergebnis) {
      return NextResponse.json(
        { error: 'Keine Lösung gefunden. Möglicherweise nicht genug Fahrer oder Plätze verfügbar.' },
        { status: 400 }
      );
    }

    return NextResponse.json(ergebnis);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to calculate' },
      { status: 500 }
    );
  }
}

