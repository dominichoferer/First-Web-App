import { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Calendar, TrendingUp, Users, Building2, Clock } from 'lucide-react';
import { COMPANIES, STAFF, API_BASE, getCompany } from '../config';

const VIEW_OPTIONS = [
  { key: 'week',  label: 'Diese Woche' },
  { key: 'month', label: 'Dieser Monat' },
  { key: 'quarter', label: 'Quartal' },
  { key: 'custom', label: 'Zeitraum' },
];

function getDateRange(view, customFrom, customTo) {
  const now = new Date();
  if (view === 'week') {
    const day = now.getDay() || 7;
    const mon = new Date(now); mon.setDate(now.getDate() - day + 1);
    const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    return { from: mon.toISOString().split('T')[0], to: sun.toISOString().split('T')[0] };
  }
  if (view === 'month') {
    const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
    return { from, to };
  }
  if (view === 'quarter') {
    const q = Math.floor(now.getMonth() / 3);
    const from = new Date(now.getFullYear(), q * 3, 1).toISOString().split('T')[0];
    const to = new Date(now.getFullYear(), q * 3 + 3, 0).toISOString().split('T')[0];
    return { from, to };
  }
  return { from: customFrom, to: customTo };
}

function StatCard({ icon: Icon, label, value, sub, color = 'indigo' }) {
  const colorMap = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    slate: 'bg-slate-100 text-slate-600',
  };
  return (
    <div className="card flex items-start gap-4">
      <div className={`p-3 rounded-xl ${colorMap[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-black text-slate-800 leading-tight">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const CHART_COLORS = COMPANIES.map((c) => c.color);

export default function Dashboard() {
  const [view, setView] = useState('month');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [filterUser, setFilterUser] = useState('all');
  const [filterCompany, setFilterCompany] = useState('all');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const { from, to } = useMemo(
    () => getDateRange(view, customFrom, customTo),
    [view, customFrom, customTo]
  );

  useEffect(() => {
    if (view === 'custom' && (!customFrom || !customTo)) return;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ from, to });
        if (filterUser !== 'all') params.set('user', filterUser);
        if (filterCompany !== 'all') params.set('company', filterCompany);
        const res = await fetch(`${API_BASE}/stats?${params}`);
        setStats(await res.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [from, to, filterUser, filterCompany]);

  const topCompany = stats?.byCompany?.[0];
  const topUser = stats?.byUser?.[0];

  // Tages-Chart mit Wochentag-Labels
  const dayData = useMemo(() => {
    if (!stats?.byDay) return [];
    return stats.byDay.map((d) => ({
      ...d,
      label: new Date(d.date + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }),
    }));
  }, [stats]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
          {VIEW_OPTIONS.map((v) => (
            <button
              key={v.key}
              onClick={() => setView(v.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                view === v.key ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        {view === 'custom' && (
          <div className="flex items-center gap-2">
            <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="input py-1.5 text-xs" />
            <span className="text-slate-400 text-xs">bis</span>
            <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="input py-1.5 text-xs" />
          </div>
        )}

        <div className="flex gap-2 ml-auto">
          <select value={filterUser} onChange={(e) => setFilterUser(e.target.value)} className="input py-1.5 text-xs font-semibold">
            <option value="all">Alle Mitarbeiter</option>
            {STAFF.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
          </select>
          <select value={filterCompany} onChange={(e) => setFilterCompany(e.target.value)} className="input py-1.5 text-xs font-semibold">
            <option value="all">Alle Firmen</option>
            {COMPANIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <div className="flex gap-1.5">
            {[0,1,2].map((i) => <div key={i} className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}
          </div>
        </div>
      )}

      {stats && !loading && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={Clock} label="Gesamtstunden" value={`${parseFloat(stats.totalHours).toFixed(1)}h`} sub={`${stats.entryCount} Einträge`} color="indigo" />
            <StatCard icon={Calendar} label="Zeitraum" value={from === to ? new Date(from + 'T12:00:00').toLocaleDateString('de-DE') : `${new Date(from + 'T12:00:00').toLocaleDateString('de-DE', {day:'2-digit',month:'2-digit'})} – ${new Date(to + 'T12:00:00').toLocaleDateString('de-DE', {day:'2-digit',month:'2-digit'})}`} sub={`${VIEW_OPTIONS.find(v=>v.key===view)?.label || 'Zeitraum'}`} color="slate" />
            <StatCard icon={Building2} label="Top Firma" value={topCompany ? getCompany(topCompany.company).name : '–'} sub={topCompany ? `${parseFloat(topCompany.hours).toFixed(1)}h` : ''} color="green" />
            <StatCard icon={Users} label="Top Mitarbeiter" value={topUser ? (STAFF.find(s=>s.code===topUser.user)?.name || topUser.user) : '–'} sub={topUser ? `${parseFloat(topUser.hours).toFixed(1)}h` : ''} color="amber" />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Stunden pro Tag */}
            <div className="card">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Stunden pro Tag</h3>
              {dayData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={dayData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                      formatter={(v) => [`${parseFloat(v).toFixed(1)}h`, 'Stunden']}
                    />
                    <Bar dataKey="hours" radius={[4, 4, 0, 0]} fill="#6366f1" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">Keine Daten</div>
              )}
            </div>

            {/* Stunden pro Firma */}
            <div className="card">
              <h3 className="text-sm font-bold text-slate-700 mb-4">Stunden nach Firma</h3>
              {stats.byCompany.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={stats.byCompany}
                      dataKey="hours"
                      nameKey="company"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ company, percent }) => `${company} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {stats.byCompany.map((entry) => (
                        <Cell key={entry.company} fill={getCompany(entry.company).color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                      formatter={(v) => [`${parseFloat(v).toFixed(1)}h`, 'Stunden']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">Keine Daten</div>
              )}
            </div>
          </div>

          {/* Tabelle: Stunden pro Mitarbeiter */}
          <div className="card">
            <h3 className="text-sm font-bold text-slate-700 mb-4">Stunden pro Mitarbeiter</h3>
            <div className="space-y-2">
              {stats.byUser.length === 0 && <p className="text-slate-400 text-sm">Keine Daten</p>}
              {stats.byUser.map((u) => {
                const person = STAFF.find((s) => s.code === u.user);
                const pct = stats.totalHours > 0 ? (u.hours / stats.totalHours) * 100 : 0;
                return (
                  <div key={u.user} className="flex items-center gap-3">
                    <div className="w-8 text-[10px] font-black text-slate-400 font-mono">{u.user}</div>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-700">{person?.name || u.user}</span>
                        <span className="font-bold text-slate-800">{parseFloat(u.hours).toFixed(1)}h</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stunden pro Firma – Balken */}
          <div className="card">
            <h3 className="text-sm font-bold text-slate-700 mb-4">Stunden nach Firma (Detail)</h3>
            <div className="space-y-2">
              {stats.byCompany.length === 0 && <p className="text-slate-400 text-sm">Keine Daten</p>}
              {stats.byCompany.map((c) => {
                const company = getCompany(c.company);
                const pct = stats.totalHours > 0 ? (c.hours / stats.totalHours) * 100 : 0;
                return (
                  <div key={c.company} className="flex items-center gap-3">
                    <div className="w-12">
                      <span className="badge" style={{ backgroundColor: company.color, color: '#fff' }}>{c.company}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-700">{company.name}</span>
                        <span className="font-bold text-slate-800">{parseFloat(c.hours).toFixed(1)}h · {pct.toFixed(0)}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: company.color }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
