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
    <div className="w-full max-w-5xl flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="notes-input" className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[0.95] text-foreground">
          What do you want to study?
        </label>
        <p className="text-lg text-neutral-500 max-w-2xl leading-relaxed">
          Paste notes, a topic, or textbook content. The AI will generate a flashcard deck.
        </p>
      </div>

      <div className="relative border border-border bg-card rounded-3xl focus-within:ring-4 focus-within:ring-primary/10 transition-all duration-300 shadow-sm">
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
          className={`w-full min-h-[300px] max-h-[420px] p-6 pb-20 rounded-3xl bg-transparent text-lg leading-relaxed text-foreground resize-none focus:outline-none placeholder:text-muted-foreground/40 disabled:opacity-60 transition-all duration-300 ${
            error ? 'border-destructive/20 focus:ring-destructive' : ''
          }`}
          placeholder="e.g. Photosynthesis is the process by which plants use sunlight to convert CO₂ and water into glucose..."
        />
        
        <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between border-t border-border/10 pt-3">
          <p id="input-hint" className="text-xs text-muted-foreground/60 hidden sm:block">
            Tip: <kbd className="px-1.5 py-0.5 rounded border border-border text-[10px] font-mono bg-secondary">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 rounded border border-border text-[10px] font-mono bg-secondary">Enter</kbd> to generate
          </p>
          <div className="flex items-center gap-2 ml-auto">
            {value && !loading && (
              <button
                onClick={() => { onChange(''); ref.current?.focus(); }}
                className="p-2.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200"
                aria-label="Clear input"
              >
                <X size={16} />
              </button>
            )}
            <button
              onClick={onGenerate}
              disabled={loading || !value.trim()}
              aria-label={loading ? 'Generating flashcards, please wait' : 'Generate flashcards'}
              className="flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-bold hover:scale-[1.015] hover:-translate-y-0.5 hover:shadow-md active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none shadow-sm"
            >
              <Sparkles size={18} aria-hidden="true" />
              {loading ? 'Generating…' : 'Generate'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
