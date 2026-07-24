import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X, Check, RotateCcw, Trophy } from 'lucide-react';
import Flashcard from './Flashcard';

export default function FlashcardDeck({ deck }) {
  const [cards, setCards] = useState(deck.flashcards || []);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [hardIds, setHardIds] = useState(new Set());
  const [doneIds, setDoneIds] = useState(new Set());
  const [finished, setFinished] = useState(false);

  const current = cards[index];

  const goNext = useCallback(() => {
    setIsFlipped(false);
    setIndex(prevIndex => {
      if (prevIndex < cards.length - 1) {
        return prevIndex + 1;
      } else {
        setFinished(true);
        return prevIndex;
      }
    });
  }, [cards.length]);

  const goPrev = useCallback(() => {
    setIsFlipped(false);
    setIndex(prevIndex => (prevIndex > 0 ? prevIndex - 1 : prevIndex));
  }, []);

  const markHard = useCallback(() => {
    if (!current) return;
    const cardId = current.id;
    setHardIds(prev => new Set([...prev, cardId]));
    setDoneIds(prev => { const s = new Set(prev); s.delete(cardId); return s; });
    goNext();
  }, [current, goNext]);

  const markDone = useCallback(() => {
    if (!current) return;
    const cardId = current.id;
    setDoneIds(prev => new Set([...prev, cardId]));
    setHardIds(prev => { const s = new Set(prev); s.delete(cardId); return s; });
    goNext();
  }, [current, goNext]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (finished) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === ' ') { e.preventDefault(); setIsFlipped(f => !f); }
      if (e.key === 'd') markHard();
      if (e.key === 'g') markDone();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, goNext, goPrev, markHard, markDone]);

  const retryHard = () => {
    const hardCards = deck.flashcards.filter(c => hardIds.has(c.id));
    setCards(hardCards);
    setIndex(0);
    setIsFlipped(false);
    setFinished(false);
    setHardIds(new Set());
    setDoneIds(new Set());
  };

  const restart = () => {
    setCards(deck.flashcards);
    setIndex(0);
    setIsFlipped(false);
    setFinished(false);
    setHardIds(new Set());
    setDoneIds(new Set());
  };

  if (!cards.length) {
    return <p className="text-center text-muted-foreground py-8">No cards in this deck.</p>;
  }

  if (finished) {
    return (
      <div className="w-full max-w-4xl bg-card border border-border p-16 md:p-20 rounded-3xl shadow-sm flex flex-col items-center gap-8 text-center">
        <div className="w-16 h-16 rounded-full border-2 border-border flex items-center justify-center">
          <Trophy size={28} className="text-foreground" />
        </div>
        <div>
          <h2 className="text-4xl font-bold text-foreground mb-2">Deck Complete</h2>
          <p className="text-muted-foreground">You reviewed {cards.length} cards.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 w-full text-sm">
          <div className="bg-secondary rounded-xl p-4">
            <p className="text-2xl font-bold text-foreground">{doneIds.size}</p>
            <p className="text-muted-foreground">Got it</p>
          </div>
          <div className="bg-secondary rounded-xl p-4">
            <p className="text-2xl font-bold text-foreground">{hardIds.size}</p>
            <p className="text-muted-foreground">Hard</p>
          </div>
        </div>
        <div className="flex flex-col w-full gap-3 mt-2">
          {hardIds.size > 0 && (
            <button
              onClick={retryHard}
              className="w-full py-4 bg-primary text-primary-foreground rounded-full font-bold hover:scale-[1.02] hover:shadow-md active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <RotateCcw size={16} />
              Retry {hardIds.size} Hard Card{hardIds.size !== 1 ? 's' : ''}
            </button>
          )}
          <button
            onClick={restart}
            className="w-full py-4 border border-border bg-card text-foreground rounded-full font-bold hover:bg-secondary hover:scale-[1.02] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} />
            Restart All
          </button>
        </div>
      </div>
    );
  }

  const progress = (index / cards.length) * 100;
  const isHard = hardIds.has(current.id);
  const isDone = doneIds.has(current.id);

  return (
    <div className="w-full flex flex-col items-center gap-6" aria-label="Flashcard deck">
      {/* Title + Progress */}
      <div className="text-center w-full max-w-4xl">
        <h2 className="text-3xl font-bold text-foreground mb-5">{deck.title}</h2>
        <div
          role="progressbar"
          aria-valuenow={index + 1}
          aria-valuemin={1}
          aria-valuemax={cards.length}
          aria-label={`Card ${index + 1} of ${cards.length}`}
          className="w-full bg-secondary rounded-full h-2 mb-2 overflow-hidden"
        >
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground">{index + 1} / {cards.length}</p>
      </div>

      {/* Card — key forces clean remount on card change */}
      <Flashcard
        key={current.id ?? index}
        card={current}
        isFlipped={isFlipped}
        onFlip={() => setIsFlipped(f => !f)}
      />

      {/* Controls */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row justify-between items-center gap-6 mt-4">
        <div className="flex gap-2">
          <button
            onClick={goPrev}
            disabled={index === 0}
            aria-label="Previous card"
            className="p-4 rounded-full border border-border bg-card text-foreground disabled:opacity-30 hover:bg-secondary hover:scale-[1.05] active:scale-95 transition-all duration-200 shadow-sm"
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>
          <button
            onClick={goNext}
            aria-label={index === cards.length - 1 ? 'Finish deck' : 'Next card'}
            className="p-4 rounded-full border border-border bg-card text-foreground hover:bg-secondary hover:scale-[1.05] active:scale-95 transition-all duration-200 shadow-sm"
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={markHard}
            aria-label="Mark card as hard"
            aria-pressed={isHard}
            className={`flex-1 sm:flex-none px-8 py-3 rounded-full border font-bold hover:scale-[1.02] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2
              ${isHard ? 'bg-foreground text-background border-foreground shadow-sm' : 'bg-card text-foreground border-border hover:bg-secondary shadow-sm'}`}
          >
            <X size={16} aria-hidden="true" />
            Hard
          </button>
          <button
            onClick={markDone}
            aria-label="Mark card as learned"
            aria-pressed={isDone}
            className={`flex-1 sm:flex-none px-8 py-3 rounded-full font-bold hover:scale-[1.02] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 shadow-sm
              ${isDone ? 'bg-foreground text-background' : 'bg-primary text-primary-foreground hover:shadow-md'}`}
          >
            <Check size={16} aria-hidden="true" />
            Got it
          </button>
        </div>
      </div>

      {/* Keyboard hint */}
      <p className="text-xs text-muted-foreground/50 text-center">
        ← → navigate · Space flip · D hard · G got it
      </p>
    </div>
  );
}
