'use client';

import { useState, useEffect } from 'react';
import { Betreuer, Fahrzeug, BerechnungErgebnis } from '@/types';

export default function Home() {
  const [betreuer, setBetreuer] = useState<Betreuer[]>([]);
  const [jugendliche, setJugendliche] = useState(27);
  const [mtfAnzahl, setMtfAnzahl] = useState(1);
  const [ergebnis, setErgebnis] = useState<BerechnungErgebnis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newBetreuer, setNewBetreuer] = useState({
    name: '',
    sitzplaetze: 4,
    wie_oft_gefahren: 0,
  });
  const [showAddForm, setShowAddForm] = useState(false);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const response = await fetch('/api/data');
      const data = await response.json();
      setBetreuer(data.betreuer || []);
      setJugendliche(data.jugendliche || 27);
      setMtfAnzahl(data.mtf_anzahl || 1);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  }

  // Generiere Fahrzeuge automatisch aus Betreuern
  function generateFahrzeuge(): Fahrzeug[] {
    const fahrzeuge: Fahrzeug[] = [];
    
    // Gruppiere Betreuer nach Sitzplätzen (nur die beim Termin dabei sind)
    const betreuerBeimTermin = betreuer.filter((b) => b.beim_termin_dabei && b.sitzplaetze > 0);
    const plaetzeMap = new Map<number, number>();
    
    betreuerBeimTermin.forEach((b) => {
      const count = plaetzeMap.get(b.sitzplaetze) || 0;
      plaetzeMap.set(b.sitzplaetze, count + 1);
    });

    // Erstelle Fahrzeuge für jede Sitzplatz-Kategorie
    plaetzeMap.forEach((anzahl, plaetze) => {
      fahrzeuge.push({
        anzahl,
        plaetze,
        name: `Auto mit ${plaetze} Plätzen`,
        ist_mtf: false,
      });
    });

    // Füge MTFs hinzu
    if (mtfAnzahl > 0) {
      fahrzeuge.push({
        anzahl: mtfAnzahl,
        plaetze: 8, // MTF hat 8 Passagierplätze
        name: 'MTF mit 8 Plätzen',
        ist_mtf: true,
      });
    }

    // Sortiere nach Plätzen (größer zuerst)
    return fahrzeuge.sort((a, b) => b.plaetze - a.plaetze);
  }

  async function saveData() {
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ betreuer, jugendliche, mtf_anzahl: mtfAnzahl }),
      });
    } catch (err) {
      console.error('Error saving data:', err);
    }
  }

  async function calculate() {
    setLoading(true);
    setError(null);
    setErgebnis(null);

    // Validierung: Anzahl MTF-Fahrer muss mit MTF-Anzahl übereinstimmen
    const mtfFahrer = betreuer.filter((b) => b.mtf_fahren_darf && b.beim_termin_dabei).length;
    if (mtfFahrer !== mtfAnzahl) {
      setError(
        `Die Anzahl der MTF-Fahrer (${mtfFahrer}) stimmt nicht mit der Anzahl der verfügbaren MTFs (${mtfAnzahl}) überein.`
      );
      setLoading(false);
      return;
    }

    const fahrzeuge = generateFahrzeuge();

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jugendliche,
          betreuer,
          fahrzeuge,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Berechnung fehlgeschlagen');
      }

      const result = await response.json();
      setErgebnis(result);

      // Update trip counts for assigned supervisors
      // Count how many times each supervisor was assigned
      const assignmentCounts = result.zuweisungen.reduce((acc: any, z: any) => {
        if (z.betreuer?.name) {
          acc[z.betreuer.name] = (acc[z.betreuer.name] || 0) + 1;
        }
        return acc;
      }, {});

      const updatedBetreuer = betreuer.map((b) => {
        const count = assignmentCounts[b.name] || 0;
        if (count > 0) {
          return { ...b, wie_oft_gefahren: b.wie_oft_gefahren + count };
        }
        return b;
      });

      setBetreuer(updatedBetreuer);
      await saveData();
    } catch (err: any) {
      setError(err.message || 'Ein Fehler ist aufgetreten');
    } finally {
      setLoading(false);
    }
  }

  function updateBetreuer(index: number, updates: Partial<Betreuer>) {
    const updated = [...betreuer];
    updated[index] = { ...updated[index], ...updates };
    setBetreuer(updated);
  }

  function addBetreuer() {
    if (!newBetreuer.name.trim()) {
      alert('Bitte geben Sie einen Namen ein');
      return;
    }

    const betreuerToAdd: Betreuer = {
      name: newBetreuer.name,
      sitzplaetze: newBetreuer.sitzplaetze,
      mtf_fahren_darf: false,
      beim_termin_dabei: true,
      wie_oft_gefahren: newBetreuer.wie_oft_gefahren,
    };

    setBetreuer([...betreuer, betreuerToAdd]);
    setNewBetreuer({ name: '', sitzplaetze: 4, wie_oft_gefahren: 0 });
    setShowAddForm(false);
  }

  function deleteBetreuer(index: number) {
    if (confirm('Möchten Sie diesen Betreuer wirklich löschen?')) {
      const updated = betreuer.filter((_, i) => i !== index);
      setBetreuer(updated);
    }
  }

  async function handleSave() {
    await saveData();
    alert('Daten gespeichert!');
  }

  const verfuegbare_betreuer = betreuer.filter((b) => b.beim_termin_dabei);
  const gesamt_personen = jugendliche + verfuegbare_betreuer.length;

  return (
    <div className="container">
      <h1>🚗 Fahrzeug-Bedarfsberechnung</h1>

      <div className="form-group">
        <label htmlFor="jugendliche">Anzahl Jugendliche (Passagiere):</label>
        <input
          type="number"
          id="jugendliche"
          value={jugendliche}
          onChange={(e) => setJugendliche(parseInt(e.target.value) || 0)}
          min="0"
        />
      </div>

      <div className="form-group">
        <label htmlFor="mtf_anzahl">Anzahl verfügbarer MTFs:</label>
        <input
          type="number"
          id="mtf_anzahl"
          value={mtfAnzahl}
          onChange={(e) => setMtfAnzahl(parseInt(e.target.value) || 0)}
          min="0"
        />
        <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
          Anzahl der als MTF-Fahrer markierten Betreuer: {betreuer.filter((b) => b.mtf_fahren_darf && b.beim_termin_dabei).length}
          {betreuer.filter((b) => b.mtf_fahren_darf && b.beim_termin_dabei).length !== mtfAnzahl && (
            <span style={{ color: '#dc3545', marginLeft: '0.5rem' }}>
              ⚠️ Muss mit MTF-Anzahl übereinstimmen!
            </span>
          )}
        </div>
      </div>

      <h2>Betreuer-Verwaltung</h2>

      <div style={{ marginBottom: '1rem' }}>
        <button onClick={() => setShowAddForm(!showAddForm)}>
          {showAddForm ? '✖ Abbrechen' : '+ Neuen Betreuer hinzufügen'}
        </button>
        <button onClick={handleSave} className="secondary" style={{ marginLeft: '1rem' }}>
          💾 Daten speichern
        </button>
      </div>

      {showAddForm && (
        <div className="add-betreuer-form">
          <div>
            <label>Name:</label>
            <input
              type="text"
              value={newBetreuer.name}
              onChange={(e) =>
                setNewBetreuer({ ...newBetreuer, name: e.target.value })
              }
              placeholder="Name des Betreuers"
            />
          </div>
          <div>
            <label>Sitzplätze:</label>
            <input
              type="number"
              value={newBetreuer.sitzplaetze}
              onChange={(e) =>
                setNewBetreuer({
                  ...newBetreuer,
                  sitzplaetze: parseInt(e.target.value) || 0,
                })
              }
              min="0"
            />
          </div>
          <div>
            <label>Bereits gefahren:</label>
            <input
              type="number"
              value={newBetreuer.wie_oft_gefahren}
              onChange={(e) =>
                setNewBetreuer({
                  ...newBetreuer,
                  wie_oft_gefahren: parseInt(e.target.value) || 0,
                })
              }
              min="0"
            />
          </div>
          <div>
            <button onClick={addBetreuer}>Hinzufügen</button>
          </div>
        </div>
      )}

      <div className="betreuer-list">
        {betreuer.map((betreuer, index) => (
          <div key={index} className="betreuer-card">
            <div className="betreuer-name">{betreuer.name}</div>
            <div>
              <label>
                Sitzplätze:
                <input
                  type="number"
                  value={betreuer.sitzplaetze}
                  onChange={(e) =>
                    updateBetreuer(index, {
                      sitzplaetze: parseInt(e.target.value) || 0,
                    })
                  }
                  min="0"
                  style={{ width: '80px', marginLeft: '0.5rem' }}
                />
              </label>
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={betreuer.mtf_fahren_darf}
                onChange={(e) => {
                  const newValue = e.target.checked;
                  updateBetreuer(index, { mtf_fahren_darf: newValue });
                }}
                disabled={!betreuer.beim_termin_dabei}
              />
              <label>MTF fahren {!betreuer.beim_termin_dabei && '(nur wenn dabei)'}</label>
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={betreuer.beim_termin_dabei}
                onChange={(e) =>
                  updateBetreuer(index, { beim_termin_dabei: e.target.checked })
                }
              />
              <label>Dabei</label>
            </div>
            <div>
              <label>
                Gefahren:
                <input
                  type="number"
                  value={betreuer.wie_oft_gefahren}
                  onChange={(e) =>
                    updateBetreuer(index, {
                      wie_oft_gefahren: parseInt(e.target.value) || 0,
                    })
                  }
                  min="0"
                  style={{ width: '60px', marginLeft: '0.5rem' }}
                />
              </label>
            </div>
            <button
              onClick={() => deleteBetreuer(index)}
              className="danger"
              style={{ padding: '0.5rem 1rem' }}
            >
              Löschen
            </button>
          </div>
        ))}
      </div>

      <h2>Verfügbare Fahrzeuge (automatisch berechnet)</h2>
      <div className="betreuer-list">
        {generateFahrzeuge().map((fahrzeug, index) => (
          <div key={index} className="betreuer-card">
            <div className="betreuer-name">{fahrzeug.name}</div>
            <div>
              <strong>Anzahl: {fahrzeug.anzahl}</strong>
            </div>
            <div>
              <strong>Passagierplätze: {fahrzeug.plaetze}</strong>
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={fahrzeug.ist_mtf}
                disabled
              />
              <label>{fahrzeug.ist_mtf ? 'MTF' : 'Normales Auto'}</label>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#e7f3ff', borderRadius: '8px', fontSize: '0.9rem', color: '#004085' }}>
        <strong>ℹ️ Hinweis:</strong> Die Fahrzeuge werden automatisch aus den Betreuern berechnet. 
        Pro Betreuer mit Sitzplätzen &gt; 0 wird ein Auto erstellt. 
        Die MTFs werden zusätzlich basierend auf der eingegebenen Anzahl hinzugefügt.
      </div>

      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <button
          onClick={calculate}
          disabled={loading}
          style={{ fontSize: '1.2rem', padding: '1rem 2rem' }}
        >
          {loading ? 'Berechne...' : '🚀 Berechnung durchführen'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {ergebnis && (
        <div className="results">
          <h2>Ergebnis</h2>

          <div className="stats">
            <div className="stat-card">
              <div className="stat-value">{ergebnis.gesamt_fahrzeuge}</div>
              <div className="stat-label">Fahrzeuge benötigt</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{ergebnis.benoetigte_fahrer}</div>
              <div className="stat-label">Fahrer benötigt</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">
                {verfuegbare_betreuer.length - ergebnis.benoetigte_fahrer}
              </div>
              <div className="stat-label">Betreuer als Passagiere</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{jugendliche}</div>
              <div className="stat-label">Jugendliche</div>
            </div>
          </div>

          <div className="result-section">
            <h3>Verwendete Fahrzeuge:</h3>
            {ergebnis.verwendete_fahrzeuge.map((fahrzeug, idx) => (
              <div key={idx} style={{ marginBottom: '0.5rem' }}>
                <strong>
                  {fahrzeug.anzahl}x {fahrzeug.name}
                </strong>
                <div style={{ marginLeft: '1rem', color: '#666' }}>
                  → {fahrzeug.anzahl} Fahrer benötigt
                </div>
                <div style={{ marginLeft: '1rem', color: '#666' }}>
                  → {fahrzeug.anzahl * fahrzeug.plaetze} Passagierplätze
                </div>
              </div>
            ))}
          </div>

          <div className="result-section">
            <h3>Fahrer-Zuweisung:</h3>
            {Object.entries(
              ergebnis.zuweisungen.reduce((acc: any, zuweisung) => {
                if (!acc[zuweisung.fahrzeug_name]) {
                  acc[zuweisung.fahrzeug_name] = [];
                }
                acc[zuweisung.fahrzeug_name].push(zuweisung);
                return acc;
              }, {})
            ).map(([fahrzeugName, zuweisungen]: [string, any]) => (
              <div key={fahrzeugName} style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: '#667eea' }}>
                  {fahrzeugName}:
                </h4>
                <div className="zuweisung-list">
                  {zuweisungen.map((z: any, idx: number) => (
                    <div key={idx} className="zuweisung-item">
                      {z.betreuer ? (
                        <strong>{z.betreuer.name}</strong>
                      ) : (
                        <span style={{ color: '#dc3545' }}>
                          [KEIN BETREUER ZUGEWIESEN]
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="result-section">
            <h3>Zusammenfassung:</h3>
            <div style={{ lineHeight: '1.8' }}>
              <div>
                <strong>Gesamt benötigte Fahrer:</strong> {ergebnis.benoetigte_fahrer}
              </div>
              <div>
                <strong>Verbleibende Betreuer als Passagiere:</strong>{' '}
                {verfuegbare_betreuer.length - ergebnis.benoetigte_fahrer}
              </div>
              <div>
                <strong>Jugendliche als Passagiere:</strong> {jugendliche}
              </div>
              <div>
                <strong>Gesamt Passagiere:</strong>{' '}
                {verfuegbare_betreuer.length - ergebnis.benoetigte_fahrer + jugendliche}
              </div>
              <div>
                <strong>Gesamt verfügbare Passagierplätze:</strong>{' '}
                {ergebnis.verwendete_fahrzeuge.reduce(
                  (sum, f) => sum + f.anzahl * f.plaetze,
                  0
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

