const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// --- DATENBANK SETUP ---
const db = new Database(path.join(__dirname, 'zeiterfassung.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    company TEXT NOT NULL,
    hours REAL NOT NULL,
    description TEXT NOT NULL,
    misc TEXT DEFAULT '',
    user TEXT NOT NULL,
    timestamp TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// --- API ROUTEN ---

// Alle Einträge holen
app.get('/api/entries', (req, res) => {
  const { user, company, from, to } = req.query;
  let query = 'SELECT * FROM entries WHERE 1=1';
  const params = [];

  if (user && user !== 'all') { query += ' AND user = ?'; params.push(user); }
  if (company && company !== 'all') { query += ' AND company = ?'; params.push(company); }
  if (from) { query += ' AND date >= ?'; params.push(from); }
  if (to) { query += ' AND date <= ?'; params.push(to); }

  query += ' ORDER BY date DESC, timestamp DESC';
  const entries = db.prepare(query).all(...params);
  res.json(entries);
});

// Neuer Eintrag
app.post('/api/entries', (req, res) => {
  const { date, company, hours, description, misc, user, timestamp } = req.body;
  const stmt = db.prepare(
    'INSERT INTO entries (date, company, hours, description, misc, user, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const result = stmt.run(date, company, hours, description, misc || '', user, timestamp);
  res.json({ id: result.lastInsertRowid, ...req.body });
});

// Batch: Mehrere Einträge auf einmal
app.post('/api/entries/batch', (req, res) => {
  const entries = req.body;
  const stmt = db.prepare(
    'INSERT INTO entries (date, company, hours, description, misc, user, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const insertMany = db.transaction((items) => {
    const inserted = [];
    for (const e of items) {
      const result = stmt.run(e.date, e.company, e.hours, e.description, e.misc || '', e.user, e.timestamp);
      inserted.push({ id: result.lastInsertRowid, ...e });
    }
    return inserted;
  });
  res.json(insertMany(entries));
});

// Eintrag aktualisieren
app.put('/api/entries/:id', (req, res) => {
  const { date, company, hours, description, misc, user, timestamp } = req.body;
  db.prepare(
    'UPDATE entries SET date=?, company=?, hours=?, description=?, misc=?, user=?, timestamp=? WHERE id=?'
  ).run(date, company, hours, description, misc || '', user, timestamp, req.params.id);
  res.json({ id: parseInt(req.params.id), ...req.body });
});

// Eintrag löschen
app.delete('/api/entries/:id', (req, res) => {
  db.prepare('DELETE FROM entries WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Dashboard-Statistiken
app.get('/api/stats', (req, res) => {
  const { from, to, user, company } = req.query;
  let where = 'WHERE 1=1';
  const params = [];
  if (from) { where += ' AND date >= ?'; params.push(from); }
  if (to) { where += ' AND date <= ?'; params.push(to); }
  if (user && user !== 'all') { where += ' AND user = ?'; params.push(user); }
  if (company && company !== 'all') { where += ' AND company = ?'; params.push(company); }

  const totalHours = db.prepare(`SELECT COALESCE(SUM(hours), 0) as total FROM entries ${where}`).get(...params).total;
  const byCompany = db.prepare(`SELECT company, SUM(hours) as hours FROM entries ${where} GROUP BY company ORDER BY hours DESC`).all(...params);
  const byUser = db.prepare(`SELECT user, SUM(hours) as hours FROM entries ${where} GROUP BY user ORDER BY hours DESC`).all(...params);
  const byDay = db.prepare(`SELECT date, SUM(hours) as hours FROM entries ${where} GROUP BY date ORDER BY date ASC`).all(...params);
  const entryCount = db.prepare(`SELECT COUNT(*) as count FROM entries ${where}`).get(...params).count;

  res.json({ totalHours, byCompany, byUser, byDay, entryCount });
});

// Settings holen/setzen
app.get('/api/settings/:key', (req, res) => {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(req.params.key);
  res.json({ value: row ? row.value : null });
});

app.post('/api/settings', (req, res) => {
  const { key, value } = req.body;
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Backend läuft auf http://localhost:${PORT}`);
});
