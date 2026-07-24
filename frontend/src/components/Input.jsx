import React, { useRef } from 'react';
import { Sparkles, X } from 'lucide-react';

export default function Input({ value, onChange, onGenerate, loading, error }) {
  const ref = useRef(null);

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onGenerate();
    }
  };

  return (
    <div className="w-full max-w-3xl flex flex-col gap-3">
      <label htmlFor="notes-input" className="text-lg font-semibold text-foreground">
        What do you want to study?
      </label>
      <p className="text-sm text-muted-foreground -mt-1">
        Paste notes, a topic, or textbook content. The AI will generate a flashcard deck.
      </p>

      <div className="relative">
        <textarea
          ref={ref}
          id="notes-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          aria-label="Study notes input"
          aria-invalid={!!error}
          aria-describedby={error ? 'input-error' : 'input-hint'}
          className={`w-full h-52 md:h-64 p-4 pr-10 rounded-2xl border bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/50 disabled:opacity-60 transition-all ${
            error ? 'border-destructive/50 focus:ring-destructive' : 'border-input'
          }`}
          placeholder="e.g. Photosynthesis is the process by which plants use sunlight to convert CO₂ and water into glucose..."
        />
        {value && !loading && (
          <button
            onClick={() => { onChange(''); ref.current?.focus(); }}
            className="absolute top-3 right-3 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Clear input"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p id="input-hint" className="text-xs text-muted-foreground">
          Tip: <kbd className="px-1 py-0.5 rounded border border-border text-xs font-mono">Ctrl</kbd>+
          <kbd className="px-1 py-0.5 rounded border border-border text-xs font-mono">Enter</kbd> to generate
        </p>
        <button
          onClick={onGenerate}
          disabled={loading || !value.trim()}
          aria-label={loading ? 'Generating flashcards, please wait' : 'Generate flashcards'}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
        >
          <Sparkles size={18} aria-hidden="true" />
          {loading ? 'Generating…' : 'Generate Flashcards'}
        </button>
      </div>
    </div>
  );
}
