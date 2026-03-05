import { useState, useCallback } from 'react';
import { API_BASE } from '../config';

export function useEntries() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchEntries = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(filters).toString();
      const res = await fetch(`${API_BASE}/entries?${params}`);
      const data = await res.json();
      setEntries(data);
    } catch (e) {
      console.error('Fetch error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const addEntry = useCallback(async (entry) => {
    const res = await fetch(`${API_BASE}/entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
    const saved = await res.json();
    setEntries(prev => [saved, ...prev]);
    return saved;
  }, []);

  const addBatch = useCallback(async (batch) => {
    const res = await fetch(`${API_BASE}/entries/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(batch),
    });
    const saved = await res.json();
    setEntries(prev => [...saved, ...prev]);
    return saved;
  }, []);

  const updateEntry = useCallback(async (id, entry) => {
    const res = await fetch(`${API_BASE}/entries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
    const updated = await res.json();
    setEntries(prev => prev.map(e => e.id === id ? updated : e));
    return updated;
  }, []);

  const deleteEntry = useCallback(async (id) => {
    await fetch(`${API_BASE}/entries/${id}`, { method: 'DELETE' });
    setEntries(prev => prev.filter(e => e.id !== id));
  }, []);

  return { entries, loading, fetchEntries, addEntry, addBatch, updateEntry, deleteEntry };
}
