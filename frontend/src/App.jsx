import { useState, useEffect } from 'react';
import {
  Sparkles, PenLine, BarChart3, Clock, ChevronDown,
  Zap, CheckCircle2
} from 'lucide-react';
import { STAFF, API_BASE } from './config';
import { useEntries } from './hooks/useEntries';
import KIInput from './components/KIInput';
import ManualInput from './components/ManualInput';
import EntriesTable from './components/EntriesTable';
import Dashboard from './components/Dashboard';

const NAV = [
  { key: 'ki',        label: 'KI-Eingabe',  icon: Sparkles  },
  { key: 'manual',    label: 'Manuell',      icon: PenLine   },
  { key: 'entries',   label: 'Einträge',     icon: Clock     },
  { key: 'dashboard', label: 'Dashboard',    icon: BarChart3 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('ki');
  const [activeUser, setActiveUser] = useState(STAFF[0]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);

  const { entries, loading, fetchEntries, addEntry, addBatch, updateEntry, deleteEntry } = useEntries();

  useEffect(() => {
    fetch(`${API_BASE}/entries`)
      .then((r) => { if (r.ok) setBackendOnline(true); return r.json(); })
      .catch(() => setBackendOnline(false));
    fetchEntries();
  }, []);

  useEffect(() => {
    if (activeTab === 'entries') fetchEntries();
  }, [activeTab]);

  const handleAdd = async (batch) => {
    if (batch.length === 1) {
      await addEntry(batch[0]);
    } else {
      await addBatch(batch);
    }
    setActiveTab('entries');
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] flex flex-col">

      {/* Header */}
      <header className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-black text-slate-900 leading-none">Zeiterfassung</h1>
              <p className="text-[10px] text-slate-400 font-medium">Marketing Team</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {NAV.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === key
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold">
              <div className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-green-400' : 'bg-red-400'}`} />
              <span className={backendOnline ? 'text-green-600' : 'text-red-500'}>
                {backendOnline ? 'Datenbank OK' : 'Backend offline'}
              </span>
            </div>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2 pl-3 pr-2 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all text-sm font-semibold text-slate-700"
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center">
                  <span className="text-[10px] font-black text-white">{activeUser.code[0]}</span>
                </div>
                {activeUser.name}
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-12 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl py-1 z-50">
                  {STAFF.map((person) => (
                    <button
                      key={person.code}
                      onClick={() => { setActiveUser(person); setUserMenuOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors ${
                        activeUser.code === person.code
                          ? 'bg-indigo-50 text-indigo-700 font-bold'
                          : 'hover:bg-slate-50 text-slate-700 font-medium'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                        <span className="text-[10px] font-black text-slate-500">{person.code}</span>
                      </div>
                      {person.name}
                      {activeUser.code === person.code && (
                        <CheckCircle2 size={14} className="ml-auto text-indigo-500" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden flex border-t border-slate-100 overflow-x-auto">
          {NAV.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 text-[10px] font-bold transition-colors min-w-[70px] ${
                activeTab === key ? 'text-indigo-600 border-t-2 border-indigo-600 -mt-px' : 'text-slate-400'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-6">

        {activeTab === 'ki' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">KI-Schnelleingabe</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Beschreibe was du gemacht hast – KI schreibt professionelle Einträge daraus.
              </p>
            </div>
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <Sparkles size={14} className="text-indigo-600" />
                </div>
                <span className="text-sm font-bold text-slate-700">
                  Eingabe für: <span className="text-indigo-600">{activeUser.name}</span>
                </span>
              </div>
              <KIInput onAdd={handleAdd} activeUser={activeUser} />
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { title: 'Mehrere Einträge', text: '"Heute 2h Grafik Servus. Gestern 1.5h Newsletter Robotunits."' },
                { title: 'Stichworte reichen', text: '"Mo 3h Social Media Vertic, Di 2h Messe CNC"' },
                { title: 'KI schreibt aus', text: 'Aus "Grafik Messe" wird eine professionelle Tätigkeitsbeschreibung.' },
              ].map((tip) => (
                <div key={tip.title} className="bg-white/60 rounded-xl p-4 border border-slate-100">
                  <p className="text-xs font-bold text-indigo-600 mb-1">{tip.title}</p>
                  <p className="text-xs text-slate-500 italic">{tip.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'manual' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">Manueller Eintrag</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Für: <span className="font-semibold text-slate-700">{activeUser.name}</span>
              </p>
            </div>
            <div className="card">
              <ManualInput onAdd={handleAdd} activeUser={activeUser} />
            </div>
          </div>
        )}

        {activeTab === 'entries' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">Alle Einträge</h2>
                <p className="text-sm text-slate-500 mt-0.5">Alle erfassten Zeiten – editierbar und filterbar.</p>
              </div>
              <button onClick={() => fetchEntries()} className="btn-secondary text-xs py-2">
                Aktualisieren
              </button>
            </div>
            {loading ? (
              <div className="card flex items-center justify-center py-16">
                <div className="flex gap-1.5">
                  {[0,1,2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            ) : (
              <EntriesTable
                entries={entries}
                onUpdate={updateEntry}
                onDelete={deleteEntry}
                showFilters
              />
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">Dashboard</h2>
              <p className="text-sm text-slate-500 mt-0.5">Auswertungen nach Zeitraum, Mitarbeiter und Firma.</p>
            </div>
            <Dashboard />
          </div>
        )}
      </main>

      <footer className="py-4 text-center text-xs text-slate-400 border-t border-slate-100 bg-white">
        Marketing Zeiterfassung · Daten werden lokal in SQLite gespeichert
      </footer>
    </div>
  );
}
