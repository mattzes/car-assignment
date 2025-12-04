import { AppData, Betreuer, BetreuerStored } from '@/types';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data.json');

export function getDefaultData(): AppData {
  // Versuche zuerst, Daten aus data.json zu laden
  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
      const data = JSON.parse(fileContent);
      
      // Migration: Wenn alte Datenstruktur (mit fahrzeuge), konvertiere zu neuer Struktur
      if (data.fahrzeuge && !data.mtf_anzahl) {
        const mtfFahrzeug = data.fahrzeuge.find((f: any) => f.ist_mtf);
        const betreuer = data.betreuer || [];
        const cleanedBetreuer = betreuer.map((b: any) => ({
          name: b.name,
          sitzplaetze: b.sitzplaetze,
          wie_oft_gefahren: b.wie_oft_gefahren,
        }));
        return {
          betreuer: cleanedBetreuer,
          jugendliche: data.jugendliche ?? 0,
          mtf_anzahl: mtfFahrzeug ? mtfFahrzeug.anzahl : 1,
        };
      }
      
      // Bereinige Betreuer-Daten (entferne UI-Felder falls vorhanden)
      const betreuer = (data.betreuer || []).map((b: any) => ({
        name: b.name,
        sitzplaetze: b.sitzplaetze,
        wie_oft_gefahren: b.wie_oft_gefahren,
      }));
      
      return {
        betreuer,
        jugendliche: data.jugendliche ?? 0,
        mtf_anzahl: data.mtf_anzahl ?? 1,
      };
    }
  } catch (error) {
    console.error('Error loading data in getDefaultData:', error);
  }
  
  // Wenn data.json nicht existiert, erstelle eine leere Datei mit Default-Werten
  const defaultData: AppData = {
    betreuer: [],
    jugendliche: 0,
    mtf_anzahl: 1,
  };
  
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error creating default data.json:', error);
  }
  
  return defaultData;
}

// Konvertiert gespeicherte Betreuer-Daten zu Betreuer mit Default-Werten für UI-Felder
export function convertStoredToBetreuer(stored: BetreuerStored[]): Betreuer[] {
  return stored.map((b) => ({
    ...b,
    mtf_fahren_darf: false,
    beim_termin_dabei: false,
  }));
}

// Konvertiert Betreuer zu gespeicherte Daten (entfernt UI-Felder)
export function convertBetreuerToStored(betreuer: Betreuer[]): BetreuerStored[] {
  return betreuer.map((b) => ({
    name: b.name,
    sitzplaetze: b.sitzplaetze,
    wie_oft_gefahren: b.wie_oft_gefahren,
  }));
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
        const betreuer = data.betreuer || [];
        // Entferne UI-Felder falls vorhanden
        const cleanedBetreuer = betreuer.map((b: any) => ({
          name: b.name,
          sitzplaetze: b.sitzplaetze,
          wie_oft_gefahren: b.wie_oft_gefahren,
        }));
        return {
          betreuer: cleanedBetreuer,
          jugendliche: data.jugendliche ?? 0,
          mtf_anzahl: mtfFahrzeug ? mtfFahrzeug.anzahl : 1,
        };
      }
      
      // Bereinige Betreuer-Daten (entferne UI-Felder falls vorhanden)
      const betreuer = (data.betreuer || []).map((b: any) => ({
        name: b.name,
        sitzplaetze: b.sitzplaetze,
        wie_oft_gefahren: b.wie_oft_gefahren,
      }));
      
      return {
        betreuer,
        jugendliche: data.jugendliche ?? 0,
        mtf_anzahl: data.mtf_anzahl ?? 1,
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

