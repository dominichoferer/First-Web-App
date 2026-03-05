import { useState } from 'react';
import { Plus } from 'lucide-react';
import { COMPANIES } from '../config';

export default function ManualInput({ onAdd, activeUser }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    company: 'SEI',
    hours: '',
    description: '',
    misc: '',
  });

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.hours || !form.description) return;
    const entry = {
      ...form,
      hours: parseFloat(String(form.hours).replace(',', '.')),
      user: activeUser.code,
      timestamp: new Date().toISOString(),
    };
    await onAdd([entry]);
    setForm((f) => ({ ...f, hours: '', description: '', misc: '' }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Firmen-Auswahl */}
      <div>
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Firma</label>
        <div className="flex flex-wrap gap-2">
          {COMPANIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => set('company', c.id)}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all border-2 ${
                form.company === c.id
                  ? 'border-slate-800 scale-105 shadow-md'
                  : 'border-transparent opacity-60 hover:opacity-90'
              }`}
              style={{ backgroundColor: c.color, color: '#fff' }}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Datum</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
            className="input w-full"
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stunden</label>
          <input
            type="text"
            placeholder="z.B. 2.5"
            value={form.hours}
            onChange={(e) => set('hours', e.target.value)}
            className="input w-full"
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sonstiges</label>
          <input
            type="text"
            placeholder="Optional"
            value={form.misc}
            onChange={(e) => set('misc', e.target.value)}
            className="input w-full"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Beschreibung / Tätigkeit</label>
        <textarea
          placeholder="Was wurde gemacht?"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          className="input w-full h-20 resize-none"
          required
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Eintrag speichern
        </button>
      </div>
    </form>
  );
}
