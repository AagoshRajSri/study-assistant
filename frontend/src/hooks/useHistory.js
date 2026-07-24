import { useState, useEffect } from 'react';

const STORAGE_KEY = 'flashcard-history';
const MAX_ENTRIES = 20;

export function useHistory() {
  const [history, setHistory] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); } catch {}
  }, [history]);

  const addDeck = (deck) => {
    const entry = { ...deck, id: Date.now(), createdAt: new Date().toISOString() };
    setHistory(prev => [entry, ...prev].slice(0, MAX_ENTRIES));
    return entry;
  };

  const deleteDeck = (id) => setHistory(prev => prev.filter(d => d.id !== id));
  const clearAll = () => setHistory([]);

  return { history, addDeck, deleteDeck, clearAll };
}
