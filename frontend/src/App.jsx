import React, { useState } from 'react';
import { BookOpen, Moon, Sun, History as HistoryIcon, Settings as SettingsIcon, ArrowLeft } from 'lucide-react';

import { useDarkMode } from './hooks/useDarkMode';
import { useHistory } from './hooks/useHistory';
import { useFlashcards } from './hooks/useFlashcards';

import Input from './components/Input';
import LoadingState from './components/LoadingState';
import ErrorState from './components/ErrorState';
import EmptyState from './components/EmptyState';
import FlashcardDeck from './components/FlashcardDeck';
import History from './components/History';
import Settings from './components/Settings';

// View states
const VIEW = { HOME: 'home', DECK: 'deck', HISTORY: 'history', SETTINGS: 'settings' };

export default function App() {
  const [dark, setDark] = useDarkMode();
  const { history, addDeck, deleteDeck, clearAll } = useHistory();
  const { deck, loading, error, generate, reset, setDeck } = useFlashcards();

  const [inputText, setInputText] = useState('');
  const [view, setView] = useState(VIEW.HOME);

  const handleGenerate = async () => {
    if (!inputText.trim()) return;
    const result = await generate(inputText);
    if (result) {
      const withMeta = addDeck(result);
      setDeck(withMeta);
      setView(VIEW.DECK);
    }
  };

  const handleLoadFromHistory = (d) => {
    setDeck(d);
    setView(VIEW.DECK);
  };

  const handleBackToHome = () => {
    reset();
    setView(VIEW.HOME);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <header className="w-full border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={handleBackToHome}
            className="flex items-center gap-2 font-bold text-xl text-foreground hover:opacity-70 transition-opacity"
            aria-label="Study Assistant — go to home"
          >
            <BookOpen size={26} aria-hidden="true" />
            <span>Study Assistant</span>
          </button>

          <nav className="flex items-center gap-1" aria-label="Main navigation">
            {view === VIEW.DECK && (
              <button
                onClick={handleBackToHome}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="New deck"
              >
                <ArrowLeft size={15} aria-hidden="true" />
                New
              </button>
            )}
            <button
              onClick={() => setView(v => v === VIEW.HISTORY ? VIEW.HOME : VIEW.HISTORY)}
              aria-label={`History (${history.length} decks)`}
              aria-pressed={view === VIEW.HISTORY}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors
                ${view === VIEW.HISTORY ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
            >
              <HistoryIcon size={16} aria-hidden="true" />
              <span className="hidden sm:inline">History</span>
              {history.length > 0 && (
                <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full font-bold leading-none">
                  {history.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setView(v => v === VIEW.SETTINGS ? VIEW.HOME : VIEW.SETTINGS)}
              aria-label="Settings"
              aria-pressed={view === VIEW.SETTINGS}
              className={`p-2 rounded-lg text-sm transition-colors
                ${view === VIEW.SETTINGS ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
            >
              <SettingsIcon size={16} aria-hidden="true" />
            </button>
            <button
              onClick={() => setDark(d => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </nav>
        </div>
      </header>

      {/* ── Main Content ─────────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 md:py-12 flex flex-col items-center gap-8">

        {/* History view */}
        {view === VIEW.HISTORY && (
          <History
            history={history}
            onLoad={handleLoadFromHistory}
            onDelete={deleteDeck}
            onClear={clearAll}
            onClose={() => setView(VIEW.HOME)}
          />
        )}

        {/* Settings view */}
        {view === VIEW.SETTINGS && (
          <Settings onClose={() => setView(VIEW.HOME)} />
        )}

        {/* Home view */}
        {view === VIEW.HOME && (
          <>
            <Input
              value={inputText}
              onChange={setInputText}
              onGenerate={handleGenerate}
              loading={loading}
              error={error}
            />
            {loading && <LoadingState />}
            {!loading && error && (
              <ErrorState message={error} onRetry={handleGenerate} />
            )}
            {!loading && !error && <EmptyState />}
          </>
        )}

        {/* Deck view */}
        {view === VIEW.DECK && deck && (
          <FlashcardDeck deck={deck} />
        )}

      </main>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground/60">
        Study Assistant · AI-powered flashcards · Built with React + Node.js
      </footer>
    </div>
  );
}
