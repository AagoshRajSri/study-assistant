import { useState, useRef, useCallback } from 'react';
import { generateFlashcards } from '../utils/api';

export function useFlashcards() {
  const [deck, setDeck] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const generate = useCallback(async (text) => {
    // Cancel any in-flight request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setDeck(null);

    try {
      const data = await generateFlashcards(text, controller.signal);
      if (abortRef.current !== controller) return null; // stale
      setDeck(data);
      return data;
    } catch (err) {
      if (err.name === 'AbortError') return null;
      setError(err.message || 'Something went wrong. Please try again.');
      return null;
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setDeck(null);
    setError(null);
    setLoading(false);
  }, []);

  return { deck, loading, error, generate, reset, setDeck };
}
