export interface Betreuer {
  name: string;
  sitzplaetze: number; // Maximale Anzahl Sitzplätze die der Betreuer fahren kann
  mtf_fahren_darf: boolean; // Darf MTF fahren (ja/nein)
  beim_termin_dabei: boolean; // Ist beim Termin dabei und soll berücksichtigt werden
  wie_oft_gefahren: number; // Wie oft der Betreuer bereits gefahren ist
}

export interface Fahrzeug {
  anzahl: number;
  plaetze: number; // Passagierplätze (ohne Fahrer)
  name: string;
  ist_mtf: boolean;
}

export interface FahrzeugZuweisung {
  fahrzeug_name: string;
  fahrzeug_plaetze: number;
  betreuer: Betreuer | null;
}

export interface BerechnungErgebnis {
  verwendete_fahrzeuge: Array<{ anzahl: number; plaetze: number; name: string; ist_mtf: boolean }>;
  benoetigte_fahrer: number;
  zuweisungen: FahrzeugZuweisung[];
  gesamt_fahrzeuge: number;
}

// Betreuer-Daten wie sie in der JSON-Datei gespeichert werden (ohne temporäre UI-Felder)
export interface BetreuerStored {
  name: string;
  sitzplaetze: number;
  wie_oft_gefahren: number;
}

export interface AppData {
  betreuer: BetreuerStored[];
  jugendliche: number;
  mtf_anzahl: number; // Anzahl verfügbarer MTFs
}

