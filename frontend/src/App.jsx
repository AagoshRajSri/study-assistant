import React, { useState, useEffect, useRef } from 'react';
import { Moon, Sun, Loader2, BookOpen, AlertCircle } from 'lucide-react';
import FlashcardDeck from './components/FlashcardDeck';

function App() {
  const [inputText, setInputText] = useState('');
  const [deck, setDeck] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      setError('Please enter some notes or a topic first.');
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setLoading(true);
    setError(null);
    setDeck(null);

    try {
      const response = await fetch('http://localhost:5000/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText }),
        signal: abortController.signal
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate flashcards.');
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setDeck(data);
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Fetch aborted');
      } else {
        setError(err.message || 'An unexpected error occurred. Please try again.');
      }
    } finally {
      if (abortControllerRef.current === abortController) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-2 text-primary">
          <BookOpen size={36} />
          Study Assistant
        </h1>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-full hover:bg-secondary transition-colors"
          aria-label="Toggle Dark Mode"
        >
          {darkMode ? <Sun size={24} /> : <Moon size={24} />}
        </button>
      </div>

      {!deck ? (
        <div className="w-full max-w-3xl flex flex-col gap-6 bg-card p-6 md:p-8 rounded-3xl shadow-xl border border-border">
          <div className="flex flex-col gap-2">
            <label htmlFor="notes" className="text-lg font-semibold text-card-foreground">
              What do you want to learn today?
            </label>
            <p className="text-sm text-muted-foreground">
              Paste your notes, a topic, or textbook content, and we'll generate an interactive flashcard deck for you.
            </p>
          </div>
          <textarea
            id="notes"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="e.g. Mitochondria is the powerhouse of the cell..."
            className="w-full h-48 md:h-64 p-4 rounded-xl border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
          />
          {error && (
            <div className="bg-destructive/10 text-destructive p-4 rounded-xl flex items-center gap-3">
              <AlertCircle size={20} />
              <p>{error}</p>
            </div>
          )}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-lg hover:bg-primary/90 transition-all disabled:opacity-70 flex justify-center items-center gap-2 shadow-lg hover:shadow-primary/25"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={24} />
                Generating...
              </>
            ) : (
              'Generate Flashcards'
            )}
          </button>
        </div>
      ) : (
        <div className="w-full flex flex-col items-center">
          <button
            onClick={() => {
              setDeck(null);
              setInputText('');
            }}
            className="mb-6 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors self-start ml-auto md:mr-auto md:ml-0"
          >
            &larr; Create New Deck
          </button>
          <FlashcardDeck deck={deck} />
        </div>
      )}
    </div>
  );
}

export default App;
