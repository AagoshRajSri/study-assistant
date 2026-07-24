// Request counter to detect and discard stale responses
let _reqId = 0;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Generate flashcards from the given text.
 * Throws on error (including AbortError and stale responses).
 */
export async function generateFlashcards(text, signal) {
  const id = ++_reqId;

  const response = await fetch(`${API_URL}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal,
  });

  // If a newer request has already been issued, discard this response
  if (id < _reqId) {
    throw new DOMException('Stale response discarded', 'AbortError');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Server error ${response.status}`);
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data;
}
