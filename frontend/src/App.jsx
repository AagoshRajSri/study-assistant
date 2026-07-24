import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, Moon, Sun, History as HistoryIcon, Settings as SettingsIcon, ArrowLeft, Globe, Code2 } from 'lucide-react';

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
import LogoLoop from './components/LogoLoop';

// View states
const VIEW = { HOME: 'home', DECK: 'deck', HISTORY: 'history', SETTINGS: 'settings' };

// SVG icons for brand logos (prevents Lucide brand export issues)
const GithubIcon = () => (
  <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
  </svg>
);

const LinkedinIcon = () => (
  <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.762-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
  </svg>
);

const footerItems = [
  { node: <span className="flex items-center gap-1.5 font-semibold"><GithubIcon /> GitHub</span>, href: "https://github.com/AagoshRajSri" },
  { node: <span className="text-muted-foreground text-sm font-medium">Tech stack meticulously curated to impress engineering managers</span> },
  { node: <span className="flex items-center gap-1.5 font-semibold"><LinkedinIcon /> LinkedIn</span>, href: "https://www.linkedin.com/in/aagoshrajsrivastava/" },
  { node: <span className="text-muted-foreground text-sm font-medium">Powered by excessive coffee and a passion for clean code</span> },
  { node: <span className="flex items-center gap-1.5 font-semibold"><Globe size={16}/> Portfolio</span>, href: "https://aagosh-os.vercel.app" },
  { node: <span className="text-muted-foreground text-sm font-medium">No LLMs were harmed during the generation of these flashcards</span> },
  { node: <span className="flex items-center gap-1.5 font-semibold"><Code2 size={16}/> LeetCode</span>, href: "https://leetcode.com/u/AagoshRaj/" },
  { node: <span className="text-muted-foreground text-sm font-medium">100% locally sourced, artisanal React components</span> },
];

export default function App() {
  const [dark, setDark] = useDarkMode();
  const { history, addDeck, deleteDeck, clearAll } = useHistory();
  const { deck, loading, error, generate, reset, setDeck } = useFlashcards();

  const [inputText, setInputText] = useState('');
  const [view, setView] = useState(VIEW.HOME);
  const queueRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  const handleGenerate = async () => {
    if (!inputText.trim()) return;

    // Smooth scroll to the target ref right below the input workspace
    setTimeout(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        queueRef.current?.scrollIntoView({ block: 'start' });
      } else {
        queueRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }, 80);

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
      <header className="w-full sticky top-0 bg-background/90 backdrop-blur-md z-10 pt-6 pb-4">
        <div className="max-w-[1400px] mx-auto px-8 flex items-center justify-between">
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
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary hover:scale-[1.02] active:scale-95 transition-all duration-200"
                aria-label="New deck"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                New
              </button>
            )}
            <button
              onClick={() => setView(v => v === VIEW.HISTORY ? VIEW.HOME : VIEW.HISTORY)}
              aria-label={`History (${history.length} decks)`}
              aria-pressed={view === VIEW.HISTORY}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium hover:scale-[1.02] active:scale-95 transition-all duration-200
                ${view === VIEW.HISTORY ? 'bg-secondary text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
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
              className={`p-2.5 rounded-full text-sm hover:scale-[1.02] active:scale-95 transition-all duration-200
                ${view === VIEW.SETTINGS ? 'bg-secondary text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
            >
              <SettingsIcon size={16} aria-hidden="true" />
            </button>
            <button
              onClick={() => setDark(d => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary hover:scale-[1.02] active:scale-95 transition-all duration-200"
            >
              {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </nav>
        </div>
      </header>

      {/* ── Main Content ─────────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-8 py-8 flex flex-col items-center justify-start gap-12">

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
            <div ref={queueRef} className="scroll-mt-24 w-full flex flex-col items-center gap-8">
              {loading && <LoadingState />}
              {!loading && error && (
                <ErrorState message={error} onRetry={handleGenerate} />
              )}
              {!loading && !error && <EmptyState />}
            </div>
          </>
        )}

        {/* Deck view */}
        {view === VIEW.DECK && deck && (
          <FlashcardDeck deck={deck} />
        )}

      </main>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-background overflow-hidden relative">
        <LogoLoop
          logos={footerItems}
          speed={40}
          direction="left"
          logoHeight={24}
          gap={40}
          hoverSpeed={10}
          scaleOnHover={true}
          fadeOut={true}
          fadeOutColor="var(--bg-main)"
          ariaLabel="Footer social links and witty messages"
        />
      </footer>
    </div>
  );
}
