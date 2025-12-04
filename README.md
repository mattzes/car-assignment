# Fahrzeug-Bedarfsberechnung App

> **⚠️ WICHTIGER HINWEIS:** Dieser gesamte Code wurde vollständig von einer KI (künstliche Intelligenz) generiert. Der Code wurde nicht manuell geschrieben, sondern durch AI-Assistenten erstellt. Bitte überprüfen Sie den Code vor der Verwendung in Produktionsumgebungen.

## Überblick

Diese Next.js Web-Anwendung berechnet automatisch die minimale Anzahl an Fahrzeugen, die benötigt wird, um alle Jugendlichen und Betreuer zu transportieren. Sie weist Betreuern Fahrzeuge zu und verteilt Fahrten gleichmäßig, um eine faire Verteilung der Fahrten zu gewährleisten.

## Technologie-Stack

- **Framework:** Next.js 14 (React)
- **Sprache:** TypeScript
- **Styling:** CSS (Custom)
- **Datenpersistenz:** JSON-Datei (lokal)

## Installation

### Voraussetzungen

- Node.js (Version 18 oder höher)
- npm oder yarn

### Setup

1. **Abhängigkeiten installieren:**

```bash
npm install
```

2. **Entwicklungsserver starten:**

```bash
npm run dev
```

3. **Anwendung öffnen:**

Öffnen Sie [http://localhost:3000](http://localhost:3000) in Ihrem Browser.

### Produktions-Build

```bash
npm run build
npm start
```

## Funktionen

### 1. Betreuer-Verwaltung

- **Betreuer hinzufügen:** Name, Sitzplätze und initiale Anzahl der Fahrten eingeben
- **Betreuer bearbeiten:** Sitzplätze, MTF-Berechtigung, Anwesenheit und Fahrten-Zähler anpassen
- **Betreuer löschen:** Nicht mehr benötigte Betreuer entfernen

### 2. Fahrzeug-Berechnung

- **Automatische Fahrzeuggenerierung:** 
  - Pro Betreuer mit Sitzplätzen > 0 wird automatisch ein Auto erstellt
  - Betreuer mit 0 Sitzplätzen werden nicht berücksichtigt
  - Fahrzeuge werden nach Sitzplatz-Kategorien gruppiert

- **MTF-Verwaltung:**
  - Anzahl verfügbarer MTFs manuell eingeben
  - MTF-Fahrer manuell auswählen (Checkbox "MTF fahren")
  - Validierung: Anzahl MTF-Fahrer muss mit MTF-Anzahl übereinstimmen

### 3. Berechnung & Zuweisung

- **Intelligente Zuweisung:**
  - Berechnet minimale Anzahl benötigter Fahrzeuge
  - Weist Betreuern Fahrzeuge zu
  - Priorisiert MTF-Fahrzeuge
  - Verteilt Fahrten gleichmäßig (Betreuer mit weniger Fahrten werden bevorzugt)

- **Ergebnis-Anzeige:**
  - Übersicht über benötigte Fahrzeuge
  - Detaillierte Fahrer-Zuweisung
  - Zusammenfassung der Passagierplätze

### 4. Datenverwaltung

- **Automatisches Speichern:** 
  - Daten werden in `data.json` im Projekt-Root gespeichert
  - Manuelles Speichern über "Daten speichern" Button
  - Fahrten-Zähler werden erst nach Klick auf "Annahmen & Speichern" aktualisiert

## Datenstruktur

### data.json

Die Anwendung speichert alle persistenten Daten in einer `data.json` Datei:

```json
{
  "betreuer": [
    {
      "name": "Max Mustermann",
      "sitzplaetze": 4,
      "wie_oft_gefahren": 0
    }
  ],
  "jugendliche": 0,
  "mtf_anzahl": 1
}
```

**Hinweis:** Die Felder `mtf_fahren_darf` und `beim_termin_dabei` werden **nicht** gespeichert, da sie pro Termin neu gesetzt werden müssen. Sie sind standardmäßig auf `false`.

### Betreuer-Daten

- `name`: Name des Betreuers
- `sitzplaetze`: Maximale Anzahl Sitzplätze, die der Betreuer fahren kann (0 = kann nicht fahren)
- `wie_oft_gefahren`: Anzahl der bereits durchgeführten Fahrten

### Temporäre UI-Felder (nicht gespeichert)

- `mtf_fahren_darf`: Darf MTF fahren (Checkbox, Standard: false)
- `beim_termin_dabei`: Ist beim Termin dabei (Checkbox, Standard: false)

## Verwendung

### 1. Betreuer hinzufügen/bearbeiten

1. Klicken Sie auf "+ Neuen Betreuer hinzufügen"
2. Geben Sie Name, Sitzplätze und initiale Fahrten-Anzahl ein
3. Klicken Sie auf "Hinzufügen"
4. Bearbeiten Sie Betreuer über die Eingabefelder in der Liste

### 2. Termin konfigurieren

1. **Jugendliche:** Geben Sie die Anzahl der zu transportierenden Jugendlichen ein
2. **MTF-Anzahl:** Geben Sie die Anzahl verfügbarer MTFs ein
3. **Betreuer markieren:**
   - Aktivieren Sie "Dabei" für anwesende Betreuer
   - Aktivieren Sie "MTF fahren" für MTF-berechtigte Betreuer
   - **Wichtig:** Anzahl MTF-Fahrer muss mit MTF-Anzahl übereinstimmen

### 3. Berechnung durchführen

1. Klicken Sie auf "🚀 Berechnung durchführen"
2. Prüfen Sie das Ergebnis
3. Klicken Sie auf "✅ Annahmen & Speichern", um die Fahrten-Zähler zu aktualisieren

## Projektstruktur

```
car-assignment/
├── app/
│   ├── api/
│   │   ├── calculate/route.ts    # API-Endpunkt für Berechnungen
│   │   └── data/route.ts         # API-Endpunkt für Daten-Laden/Speichern
│   ├── globals.css               # Globale Styles
│   ├── layout.tsx                # Root Layout
│   └── page.tsx                  # Hauptseite
├── lib/
│   ├── calculations.ts           # Berechnungslogik
│   └── data.ts                   # Datenverwaltung
├── types.ts                      # TypeScript Typen
├── data.json                     # Persistente Daten (wird automatisch erstellt)
├── package.json
├── tsconfig.json
└── README.md
```

## Algorithmus

Die Anwendung verwendet einen **Greedy-Algorithmus** für die Fahrzeugzuweisung:

1. **Fahrzeug-Generierung:** Automatisch basierend auf Betreuern mit Sitzplätzen > 0
2. **Sortierung:** Fahrzeuge werden nach Passagierplätzen sortiert (größer zuerst)
3. **Zuweisung:**
   - MTF-Fahrzeuge werden zuerst zugewiesen
   - Betreuer mit weniger Fahrten werden bevorzugt
   - Betreuer müssen die erforderlichen Sitzplätze haben

## Fehlerbehandlung

- **Nicht genug Fahrer:** Warnung, wenn nicht genug Betreuer verfügbar sind
- **Nicht genug Plätze:** Warnung, wenn nicht genug Passagierplätze verfügbar sind
- **MTF-Validierung:** Fehler, wenn Anzahl MTF-Fahrer nicht mit MTF-Anzahl übereinstimmt

## Entwicklung

### Code-Qualität

Da dieser Code vollständig von einer KI generiert wurde, wird empfohlen:

- Code-Review durchzuführen
- Tests hinzuzufügen
- Sicherheitsprüfungen durchzuführen
- Performance-Optimierungen zu erwägen

### Erweiterungen

Mögliche Erweiterungen:

- Datenbank-Integration statt JSON-Datei
- Benutzer-Authentifizierung
- Mehrere Termine verwalten
- Export-Funktionen (PDF, Excel)
- Historie der Fahrten

## Lizenz

Dieses Projekt wurde von einer KI generiert. Bitte beachten Sie die entsprechenden Lizenzen der verwendeten Dependencies (Next.js, React, etc.).

## Support

Bei Fragen oder Problemen:

1. Überprüfen Sie die Konsolen-Ausgabe auf Fehler
2. Prüfen Sie die `data.json` auf korrekte Struktur
3. Stellen Sie sicher, dass alle Abhängigkeiten installiert sind

---

**Hinweis:** Dieser Code wurde vollständig von einer KI generiert. Bitte verwenden Sie ihn verantwortungsvoll und überprüfen Sie ihn vor der Verwendung in Produktionsumgebungen.
