import { AppData, Betreuer, Fahrzeug } from '@/types';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data.json');

export function getDefaultData(): AppData {
  return {
    betreuer: [
      { name: 'Witthöft Mattes', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 0 },
      { name: 'Brackelmann Emmi', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 5 },
      { name: 'Koch Jens', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 2 },
      { name: 'Barsuhn Sarah', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 1 },
      { name: 'Kornack Beat', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 2 },
      { name: 'Prehn Marcel', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 3 },
      { name: 'Apel Thomas', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 1 },
      { name: 'Koschinski Annika', sitzplaetze: 0, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 0 },
      { name: 'Stelter Mirja', sitzplaetze: 0, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 0 },
      { name: 'Scholz Eliza', sitzplaetze: 0, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 0 },
      { name: 'Bosse Sandy', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: false, wie_oft_gefahren: 2 },
      { name: 'Wiese Julia', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: false, wie_oft_gefahren: 0 },
      { name: 'Pohrt Jana', sitzplaetze: 4, mtf_fahren_darf: false, beim_termin_dabei: false, wie_oft_gefahren: 3 },
      { name: 'Koch Lars', sitzplaetze: 4, mtf_fahren_darf: true, beim_termin_dabei: true, wie_oft_gefahren: 0 },
      { name: 'Fahlbusch Leonie', sitzplaetze: 3, mtf_fahren_darf: false, beim_termin_dabei: true, wie_oft_gefahren: 3 },
      { name: 'Pries Alexander', sitzplaetze: 3, mtf_fahren_darf: false, beim_termin_dabei: false, wie_oft_gefahren: 0 },
    ],
    jugendliche: 27,
    mtf_anzahl: 1,
  };
}

export function loadData(): AppData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
      const data = JSON.parse(fileContent);
      
      // Migration: Wenn alte Datenstruktur (mit fahrzeuge), konvertiere zu neuer Struktur
      if (data.fahrzeuge && !data.mtf_anzahl) {
        // Finde MTF-Anzahl aus alten Daten
        const mtfFahrzeug = data.fahrzeuge.find((f: any) => f.ist_mtf);
        return {
          betreuer: data.betreuer || [],
          jugendliche: data.jugendliche || 27,
          mtf_anzahl: mtfFahrzeug ? mtfFahrzeug.anzahl : 1,
        };
      }
      
      // Stelle sicher, dass alle Felder vorhanden sind
      return {
        betreuer: data.betreuer || [],
        jugendliche: data.jugendliche || 27,
        mtf_anzahl: data.mtf_anzahl || 1,
      };
    }
  } catch (error) {
    console.error('Error loading data:', error);
  }
  return getDefaultData();
}

export function saveData(data: AppData): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving data:', error);
    throw error;
  }
}

