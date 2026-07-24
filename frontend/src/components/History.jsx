import React, { useState } from 'react';
import { Trash2, X, Search, Clock } from 'lucide-react';

export default function History({ history, onLoad, onDelete, onClear, onClose }) {
  const [query, setQuery] = useState('');

  const filtered = query.trim()
    ? history.filter(d => d.title.toLowerCase().includes(query.toLowerCase()))
    : history;

  return (
    <div className="w-full max-w-6xl" role="region" aria-label="Deck history">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2.5">
          <Clock size={22} aria-hidden="true" />
          History
          <span className="text-base font-normal text-muted-foreground">({history.length})</span>
        </h2>
        <div className="flex gap-2">
          {history.length > 0 && (
            <button
              onClick={onClear}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded"
              aria-label="Clear all history"
            >
              Clear all
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Close history"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Search */}
      {history.length > 3 && (
        <div className="relative mb-6">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search decks…"
            aria-label="Search history"
            className="w-full pl-12 pr-6 py-4 rounded-full border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-4 focus:ring-primary/10 placeholder:text-muted-foreground/50 transition-all shadow-sm"
          />
        </div>
      )}

      {/* Grid using DevUI Card10 Template */}
      {filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-12 text-sm">
          {query ? 'No decks match your search.' : 'No saved decks yet.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8" role="list">
          {filtered.map(d => (
            <div
              key={d.id}
              onClick={() => onLoad(d)}
              role="button"
              tabIndex={0}
              onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onLoad(d)}
              className="flex flex-col rounded-3xl p-6 bg-card border border-border hover:shadow-lg hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 relative group focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
            >
              {/* Image container with strict monochrome filter */}
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-muted">
                <img
                  src="https://res.cloudinary.com/ddcg0rzlo/image/upload/v1652470298/9StaF0UBJfih_df0248.gif"
                  alt="Abstract deck pattern"
                  className="w-full h-full object-cover rounded-2xl filter grayscale contrast-125 brightness-90 dark:brightness-75 transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                
                {/* Delete overlay */}
                <button
                  onClick={e => {
                    e.stopPropagation();
                    onDelete(d.id);
                  }}
                  className="absolute top-3 right-3 p-2 rounded-full bg-background/90 hover:bg-destructive hover:text-destructive-foreground transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-sm"
                  aria-label={`Delete deck: ${d.title}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* DevUI Card10 Info Section */}
              <div className="flex flex-col rounded-b-xl py-4">
                <div className="flex justify-between gap-3">
                  <h3 className="font-bold text-lg text-foreground truncate flex-1" title={d.title}>
                    {d.title}
                  </h3>
                  <span className="font-bold text-foreground shrink-0 text-sm">Cards</span>
                </div>
                <div className="flex justify-between font-mono text-xs text-muted-foreground mt-1">
                  <p>#{new Date(d.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                  <p>{d.flashcards.length}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
