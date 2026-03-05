# Marketing Zeiterfassung

KI-gestützte Zeiterfassung für das Marketing-Team mit SQLite-Datenbank.

## Features

- **KI-Schnelleingabe** – Stichworte → professionelle Beschreibungen (Gemini API)
- **Manuelle Eingabe** – Formular mit Firma, Datum, Stunden, Beschreibung
- **Einträge** – Tabelle mit Filter, Sortierung, Inline-Bearbeitung & Löschen
- **Dashboard** – Auswertungen nach Woche/Monat/Quartal, Charts, Filter nach Mitarbeiter & Firma

## Start

```bash
# Terminal 1 – Backend
cd backend
node server.js

# Terminal 2 – Frontend
cd frontend
npm run dev
```

Dann im Browser öffnen: **http://localhost:5173**

## Gemini API Key

Beim ersten Start auf "API-Key eingeben" klicken.
Der Key wird nur im Browser (localStorage) gespeichert – nicht auf dem Server.

## Struktur

```
First-Web-App/
├── backend/
│   ├── server.js           # Express API + SQLite
│   └── zeiterfassung.db    # Datenbank (wird automatisch erstellt)
└── frontend/
    └── src/
        ├── App.jsx          # Haupt-App & Navigation
        ├── config.js        # Firmen & Mitarbeiter konfigurieren
        ├── components/
        │   ├── KIInput.jsx
        │   ├── ManualInput.jsx
        │   ├── EntriesTable.jsx
        │   └── Dashboard.jsx
        └── hooks/
            └── useEntries.js
```
