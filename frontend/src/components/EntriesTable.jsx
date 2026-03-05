import { useState } from 'react';
import { Pencil, Check, X, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { COMPANIES, STAFF, getCompany } from '../config';
import CompanyBadge from './CompanyBadge';

export default function EntriesTable({ entries, onUpdate, onDelete, showFilters = false }) {
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [filterUser, setFilterUser] = useState('all');
  const [filterCompany, setFilterCompany] = useState('all');

  const setEdit = (k, v) => setEditData((d) => ({ ...d, [k]: v }));

  const startEdit = (e) => { setEditId(e.id); setEditData({ ...e }); };
  const cancelEdit = () => setEditId(null);

  const saveEdit = async () => {
    await onUpdate(editId, { ...editData, hours: parseFloat(String(editData.hours).replace(',', '.')) });
    setEditId(null);
  };

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return null;
    return sortDir === 'asc' ? <ChevronUp size={12} className="inline ml-0.5" /> : <ChevronDown size={12} className="inline ml-0.5" />;
  };

  const filtered = entries
    .filter((e) => (filterUser === 'all' || e.user === filterUser) && (filterCompany === 'all' || e.company === filterCompany))
    .sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (sortKey === 'hours') { va = parseFloat(va); vb = parseFloat(vb); }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const totalHours = filtered.reduce((s, e) => s + parseFloat(e.hours || 0), 0);

  return (
    <div className="space-y-3">
      {showFilters && (
        <div className="flex flex-wrap gap-3 items-center">
          <select
            value={filterUser}
            onChange={(e) => setFilterUser(e.target.value)}
            className="input py-2 text-xs font-semibold"
          >
            <option value="all">Alle Mitarbeiter</option>
            {STAFF.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
          </select>
          <select
            value={filterCompany}
            onChange={(e) => setFilterCompany(e.target.value)}
            className="input py-2 text-xs font-semibold"
          >
            <option value="all">Alle Firmen</option>
            {COMPANIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <span className="ml-auto text-xs text-slate-500 font-medium">
            {filtered.length} Einträge · <strong>{totalHours.toFixed(1)}h</strong> gesamt
          </span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {[
                  ['company', 'Firma'],
                  ['description', 'Projekt / Tätigkeit'],
                  ['hours', 'Stunden'],
                  ['misc', 'Sonstiges'],
                  ['date', 'Datum'],
                  ['user', 'Wer'],
                ].map(([key, label]) => (
                  <th
                    key={key}
                    onClick={() => handleSort(key)}
                    className="px-4 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-600 select-none"
                  >
                    {label}<SortIcon col={key} />
                  </th>
                ))}
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((entry) => (
                <tr
                  key={entry.id}
                  className={`group transition-colors ${editId === entry.id ? 'bg-indigo-50/60' : 'hover:bg-slate-50/80'}`}
                >
                  <td className="px-4 py-3">
                    {editId === entry.id ? (
                      <select value={editData.company} onChange={(e) => setEdit('company', e.target.value)} className="input py-1 text-xs font-bold w-20">
                        {COMPANIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    ) : (
                      <CompanyBadge id={entry.company} />
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    {editId === entry.id ? (
                      <input type="text" value={editData.description} onChange={(e) => setEdit('description', e.target.value)} className="input py-1 w-full text-xs" />
                    ) : (
                      <span className="text-slate-700 font-medium leading-snug line-clamp-2">{entry.description}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {editId === entry.id ? (
                      <input type="text" value={editData.hours} onChange={(e) => setEdit('hours', e.target.value)} className="input py-1 w-16 text-xs" />
                    ) : (
                      <span className="font-bold text-slate-800">{parseFloat(entry.hours).toFixed(1)}h</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-400 italic text-xs">
                    {editId === entry.id ? (
                      <input type="text" value={editData.misc} onChange={(e) => setEdit('misc', e.target.value)} className="input py-1 w-full text-xs" />
                    ) : (
                      entry.misc || '–'
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500 text-xs">
                    {editId === entry.id ? (
                      <input type="date" value={editData.date} onChange={(e) => setEdit('date', e.target.value)} className="input py-1 text-xs" />
                    ) : (
                      new Date(entry.date + 'T12:00:00').toLocaleDateString('de-DE')
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                      {entry.user}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {editId === entry.id ? (
                      <div className="flex gap-1.5 justify-end">
                        <button onClick={saveEdit} className="p-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors">
                          <Check size={13} />
                        </button>
                        <button onClick={cancelEdit} className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-lg transition-colors">
                          <X size={13} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => startEdit(entry)} className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => onDelete(entry.id)} className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400 text-sm">
                    Keine Einträge gefunden.
                  </td>
                </tr>
              )}
            </tbody>
            {filtered.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 border-t border-slate-100">
                  <td colSpan={2} className="px-4 py-2 text-xs font-bold text-slate-500">
                    {filtered.length} Einträge
                  </td>
                  <td className="px-4 py-2 text-sm font-black text-slate-800">
                    {totalHours.toFixed(1)}h
                  </td>
                  <td colSpan={4} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
