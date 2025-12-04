import { Betreuer, Fahrzeug, FahrzeugZuweisung, BerechnungErgebnis } from '@/types';

export function kannFahrzeugFahren(
  betreuer: Betreuer,
  fahrzeug_plaetze: number,
  ist_mtf: boolean
): boolean {
  // Prüfe MTF-Berechtigung
  if (ist_mtf) {
    // Für MTF: Betreuer muss MTF-Berechtigung haben
    return betreuer.mtf_fahren_darf;
  }

  // Für normale Fahrzeuge: Prüfe ob Betreuer genug Sitzplätze fahren kann
  if (betreuer.sitzplaetze < fahrzeug_plaetze) {
    return false;
  }

  return true;
}

export function berechneMinimaleAutos(
  jugendliche: number,
  fahrzeuge: Fahrzeug[],
  betreuer_liste: Betreuer[]
): BerechnungErgebnis | null {
  // Filtere nur Betreuer die beim Termin dabei sind
  const verfuegbare_betreuer = betreuer_liste.filter((b) => b.beim_termin_dabei);

  if (verfuegbare_betreuer.length === 0) {
    return null;
  }

  // Sortiere Fahrzeuge nach Effizienz (Passagierplätze pro Fahrzeug, absteigend)
  const fahrzeuge_sorted = [...fahrzeuge].sort(
    (a, b) => b.plaetze - a.plaetze
  );

  // Greedy-Algorithmus: Verwende zuerst die größten Fahrzeuge
  const verwendete_fahrzeuge: Array<{
    anzahl: number;
    plaetze: number;
    name: string;
    ist_mtf: boolean;
  }> = [];
  let benoetigte_fahrer = 0;
  let verfuegbare_passagierplaetze = 0;
  const gesamt_personen = jugendliche + verfuegbare_betreuer.length;

  for (const fahrzeug of fahrzeuge_sorted) {
    const passagierplaetze_pro_fahrzeug = fahrzeug.plaetze;
    let verwendete_anzahl = 0;

    // Verwende so viele Fahrzeuge wie nötig, aber nicht mehr als verfügbar
    while (
      verfuegbare_passagierplaetze < gesamt_personen - benoetigte_fahrer &&
      verwendete_anzahl < fahrzeug.anzahl
    ) {
      verwendete_anzahl += 1;
      benoetigte_fahrer += 1;
      verfuegbare_passagierplaetze += passagierplaetze_pro_fahrzeug;

      // Prüfe ob wir genug haben
      if (verfuegbare_passagierplaetze >= gesamt_personen - benoetigte_fahrer) {
        break;
      }
    }

    if (verwendete_anzahl > 0) {
      verwendete_fahrzeuge.push({
        anzahl: verwendete_anzahl,
        plaetze: fahrzeug.plaetze,
        name: fahrzeug.name,
        ist_mtf: fahrzeug.ist_mtf,
      });
    }
  }

  // Prüfe ob Lösung gültig ist
  if (benoetigte_fahrer > verfuegbare_betreuer.length) {
    return null;
  }

  if (verfuegbare_passagierplaetze < gesamt_personen - benoetigte_fahrer) {
    return null;
  }

  // Weise Fahrzeuge zu
  const zuweisungen = weiseFahrzeugeZu(verwendete_fahrzeuge, verfuegbare_betreuer);

  const gesamt_fahrzeuge = verwendete_fahrzeuge.reduce(
    (sum, f) => sum + f.anzahl,
    0
  );

  return {
    verwendete_fahrzeuge,
    benoetigte_fahrer,
    zuweisungen,
    gesamt_fahrzeuge,
  };
}

function weiseFahrzeugeZu(
  verwendete_fahrzeuge: Array<{
    anzahl: number;
    plaetze: number;
    name: string;
    ist_mtf: boolean;
  }>,
  verfuegbare_betreuer: Betreuer[]
): FahrzeugZuweisung[] {
  // Erstelle Liste aller benötigten Fahrzeuge mit Details
  // Trenne MTF-Fahrzeuge von normalen Fahrzeugen für bevorzugte Zuweisung
  const mtf_fahrzeuge: Array<{ plaetze: number; name: string; ist_mtf: boolean }> = [];
  const normale_fahrzeuge: Array<{ plaetze: number; name: string; ist_mtf: boolean }> = [];

  for (const fahrzeug of verwendete_fahrzeuge) {
    for (let i = 0; i < fahrzeug.anzahl; i++) {
      if (fahrzeug.ist_mtf) {
        mtf_fahrzeuge.push({
          plaetze: fahrzeug.plaetze,
          name: fahrzeug.name,
          ist_mtf: fahrzeug.ist_mtf,
        });
      } else {
        normale_fahrzeuge.push({
          plaetze: fahrzeug.plaetze,
          name: fahrzeug.name,
          ist_mtf: fahrzeug.ist_mtf,
        });
      }
    }
  }

  // MTF-Fahrzeuge zuerst, dann normale Fahrzeuge
  const fahrzeug_zuweisungen = [...mtf_fahrzeuge, ...normale_fahrzeuge];

  // Sortiere Betreuer nach wie_oft_gefahren (aufsteigend) für gleichmäßige Verteilung
  const verfuegbare_betreuer_sorted = [...verfuegbare_betreuer].sort(
    (a, b) => a.wie_oft_gefahren - b.wie_oft_gefahren
  );

  const zugewiesene_fahrzeuge: FahrzeugZuweisung[] = [];
  const verwendete_betreuer_indices = new Set<number>();

  // Weise jedem Fahrzeug einen Betreuer zu
  for (const fahrzeug of fahrzeug_zuweisungen) {
    let betreuer_gefunden = false;

    // Für MTF-Fahrzeuge: Suche zuerst nach Betreuern mit MTF-Berechtigung
    if (fahrzeug.ist_mtf) {
      // Sortiere Betreuer: MTF-Berechtigte zuerst, dann nach wie_oft_gefahren
      const mtf_betreuer = verfuegbare_betreuer_sorted
        .map((b, idx) => ({ idx, betreuer: b }))
        .filter(
          ({ idx, betreuer }) =>
            betreuer.mtf_fahren_darf && !verwendete_betreuer_indices.has(idx)
        );

      const andere_betreuer = verfuegbare_betreuer_sorted
        .map((b, idx) => ({ idx, betreuer: b }))
        .filter(
          ({ idx, betreuer }) =>
            !betreuer.mtf_fahren_darf && !verwendete_betreuer_indices.has(idx)
        );

      // Sortiere beide Gruppen nach wie_oft_gefahren
      mtf_betreuer.sort((a, b) => a.betreuer.wie_oft_gefahren - b.betreuer.wie_oft_gefahren);
      andere_betreuer.sort((a, b) => a.betreuer.wie_oft_gefahren - b.betreuer.wie_oft_gefahren);
      const prioritaet_betreuer = [...mtf_betreuer, ...andere_betreuer];

      for (const { idx, betreuer } of prioritaet_betreuer) {
        if (kannFahrzeugFahren(betreuer, fahrzeug.plaetze, fahrzeug.ist_mtf)) {
          zugewiesene_fahrzeuge.push({
            fahrzeug_name: fahrzeug.name,
            fahrzeug_plaetze: fahrzeug.plaetze,
            betreuer: { ...betreuer },
          });
          verwendete_betreuer_indices.add(idx);
          betreuer_gefunden = true;
          break;
        }
      }
    } else {
      // Für normale Fahrzeuge: Standard-Logik
      for (let idx = 0; idx < verfuegbare_betreuer_sorted.length; idx++) {
        if (verwendete_betreuer_indices.has(idx)) {
          continue;
        }

        const betreuer = verfuegbare_betreuer_sorted[idx];
        if (kannFahrzeugFahren(betreuer, fahrzeug.plaetze, fahrzeug.ist_mtf)) {
          zugewiesene_fahrzeuge.push({
            fahrzeug_name: fahrzeug.name,
            fahrzeug_plaetze: fahrzeug.plaetze,
            betreuer: { ...betreuer },
          });
          verwendete_betreuer_indices.add(idx);
          betreuer_gefunden = true;
          break;
        }
      }
    }

    if (!betreuer_gefunden) {
      // Fallback: Suche auch bei bereits verwendeten Betreuern
      for (let idx = 0; idx < verfuegbare_betreuer_sorted.length; idx++) {
        const betreuer = verfuegbare_betreuer_sorted[idx];
        if (kannFahrzeugFahren(betreuer, fahrzeug.plaetze, fahrzeug.ist_mtf)) {
          zugewiesene_fahrzeuge.push({
            fahrzeug_name: fahrzeug.name,
            fahrzeug_plaetze: fahrzeug.plaetze,
            betreuer: { ...betreuer },
          });
          betreuer_gefunden = true;
          break;
        }
      }
    }

    if (!betreuer_gefunden) {
      zugewiesene_fahrzeuge.push({
        fahrzeug_name: fahrzeug.name,
        fahrzeug_plaetze: fahrzeug.plaetze,
        betreuer: null,
      });
    }
  }

  return zugewiesene_fahrzeuge;
}

