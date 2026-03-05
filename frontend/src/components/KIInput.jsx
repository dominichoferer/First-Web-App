import { useState } from 'react';
import { Sparkles, Send, Key } from 'lucide-react';
import { COMPANIES, COMPANY_MAP } from '../config';

const SYSTEM_PROMPT = (todayISO, todayDE, companies) => `Du bist ein präziser Zeiterfassungs-Assistent für ein Marketing-Team.
HEUTIGES DATUM: ${todayISO} (${todayDE})

AUFGABE: Extrahiere alle Zeiteinträge aus dem Benutzertext als JSON.

DATUMSREGELN:
- Kein Datum im Text → nutze "${todayISO}"
- "heute" → "${todayISO}"
- "gestern" → einen Tag vor ${todayISO}
- "diese Woche" → aktuelle Woche
- Format immer "YYYY-MM-DD"

BESCHREIBUNGSREGELN (sehr wichtig!):
- Formuliere kurze Stichworte IMMER zu professionellen, aussagekräftigen Beschreibungen aus
- Beispiele:
  • "Grafik Messe" → "Erstellung und Aufbereitung von Grafikinhalten für das aktuelle Messeprojekt"
  • "Meeting Robotunits" → "Teilnahme am Projektmeeting zur Abstimmung der Marketing-Maßnahmen für Robotunits"
  • "Social Media" → "Konzeption und Erstellung von Social-Media-Content für die aktuellen Kampagnen"
  • "Newsletter" → "Redaktionelle Aufbereitung und Gestaltung des Marketing-Newsletters"

FIRMENMAPPING:
${companies.map(c => `- ${c.name} → ${c.id}`).join('\n')}

AUSGABEFORMAT (JSON, keine andere Ausgabe):
{ "entries": [{ "date": "YYYY-MM-DD", "hours": 1.5, "company": "SEI", "description": "...", "misc": "" }] }

Benutzertext: `;

export default function KIInput({ onAdd, activeUser }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [preview, setPreview] = useState(null);

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
    setShowKeyInput(false);
  };

  const handleSubmit = async () => {
    if (!input.trim() || !apiKey) return;
    setLoading(true);
    setPreview(null);
    try {
      const now = new Date();
      const todayISO = now.toISOString().split('T')[0];
      const todayDE = now.toLocaleDateString('de-DE');
      const prompt = SYSTEM_PROMPT(todayISO, todayDE, COMPANIES) + `"${input}"`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      const result = await res.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Keine Antwort von KI');

      const extracted = JSON.parse(text);
      if (extracted.entries?.length > 0) {
        setPreview(extracted.entries);
      }
    } catch (err) {
      console.error('KI Fehler:', err);
      alert('Fehler bei der KI-Analyse. Bitte API-Key prüfen.');
    } finally {
      setLoading(false);
    }
  };

  const confirmEntries = async () => {
    if (!preview) return;
    const timestamp = new Date().toISOString();
    const batch = preview.map((e) => ({
      ...e,
      user: activeUser.code,
      misc: e.misc || '',
      timestamp,
    }));
    await onAdd(batch);
    setInput('');
    setPreview(null);
  };

  return (
    <div className="space-y-4">
      {/* API Key Banner */}
      {!apiKey && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <Key size={16} className="shrink-0" />
          <span>Gemini API-Key benötigt für KI-Schnelleingabe.</span>
          <button onClick={() => setShowKeyInput(true)} className="ml-auto font-semibold underline underline-offset-2">
            Key eingeben
          </button>
        </div>
      )}

      {showKeyInput && (
        <div className="p-4 bg-slate-50 rounded-xl space-y-3 border border-slate-200">
          <p className="text-xs text-slate-500 font-medium">Gemini API-Key (wird nur lokal gespeichert)</p>
          <div className="flex gap-2">
            <input
              type="password"
              placeholder="AIza..."
              defaultValue={apiKey}
              id="api-key-input"
              className="input flex-1"
            />
            <button
              onClick={() => saveApiKey(document.getElementById('api-key-input').value)}
              className="btn-primary py-2 px-4 text-sm"
            >
              Speichern
            </button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit();
          }}
          placeholder="Bsp: Heute 2h Grafik für Servus. Gestern 1h Meeting Robotunits. Mo 3h Social Media für Vertic..."
          className="w-full h-36 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 resize-none transition-all"
          disabled={loading}
        />
        {loading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl gap-2">
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
            <span className="text-sm font-semibold text-indigo-600">KI analysiert...</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {apiKey && (
            <button onClick={() => setShowKeyInput(!showKeyInput)} className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1">
              <Key size={12} /> API-Key ändern
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Ctrl+Enter</span>
          <button
            onClick={handleSubmit}
            disabled={loading || !input.trim() || !apiKey}
            className="btn-primary flex items-center gap-2"
          >
            <Sparkles size={16} />
            Einträge generieren
          </button>
        </div>
      </div>

      {/* Preview vor Bestätigung */}
      {preview && (
        <div className="space-y-3 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
          <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
            {preview.length} Eintrag{preview.length !== 1 ? 'e'  : ''} erkannt – prüfen & bestätigen
          </p>
          <div className="space-y-2">
            {preview.map((e, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-indigo-100 text-sm">
                <span className="badge mt-0.5 shrink-0" style={{ backgroundColor: '#4f46e5', color: '#fff' }}>
                  {e.company}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 leading-snug">{e.description}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{e.date} · {e.hours}h</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={confirmEntries} className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm">
              <Send size={14} /> Alle speichern
            </button>
            <button onClick={() => setPreview(null)} className="btn-secondary text-sm px-4">
              Verwerfen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
