import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Check, RotateCcw } from 'lucide-react';
import Flashcard from './Flashcard';

function FlashcardDeck({ deck }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cards, setCards] = useState(deck.flashcards || []);
  const [difficultCards, setDifficultCards] = useState([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);

  if (!cards.length) {
    return (
      <div className="p-8 text-center bg-card rounded-2xl shadow-sm border border-border">
        <p className="text-muted-foreground">No flashcards available in this deck.</p>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setSessionFinished(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const markDifficult = () => {
    if (!difficultCards.find(c => c.id === currentCard.id)) {
      setDifficultCards([...difficultCards, currentCard]);
    }
    handleNext();
  };

  const markEasy = () => {
    setDifficultCards(difficultCards.filter(c => c.id !== currentCard.id));
    handleNext();
  };

  const retryDifficult = () => {
    setCards(difficultCards);
    setDifficultCards([]);
    setCurrentIndex(0);
    setSessionFinished(false);
    setIsFlipped(false);
  };

  const restartAll = () => {
    setCards(deck.flashcards);
    setDifficultCards([]);
    setCurrentIndex(0);
    setSessionFinished(false);
    setIsFlipped(false);
  };

  if (sessionFinished) {
    return (
      <div className="w-full max-w-2xl bg-card p-10 rounded-3xl shadow-xl border border-border text-center flex flex-col items-center gap-6">
        <h2 className="text-3xl font-bold text-foreground">Deck Completed! 🎉</h2>
        <p className="text-muted-foreground text-lg">
          You reviewed {cards.length} cards.
        </p>
        
        {difficultCards.length > 0 && (
          <div className="border border-border p-6 rounded-2xl w-full mt-4 bg-secondary">
            <h3 className="text-xl font-semibold text-foreground mb-2">Needs Review</h3>
            <p className="text-muted-foreground mb-4">
              You marked {difficultCards.length} {difficultCards.length === 1 ? 'card' : 'cards'} as difficult.
            </p>
            <button 
              onClick={retryDifficult}
              className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <RotateCcw size={18} />
              Retry Difficult Cards
            </button>
          </div>
        )}

        <button 
          onClick={restartAll}
          className="mt-4 w-full py-3 border border-border bg-card text-foreground rounded-xl font-medium hover:bg-secondary transition-colors flex items-center justify-center gap-2"
        >
          <RotateCcw size={18} />
          Restart Entire Deck
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center gap-8">
      <div className="text-center w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-2 text-foreground">{deck.title || "Study Deck"}</h2>
        
        {/* Progress Bar */}
        <div className="w-full bg-secondary rounded-full h-2 mb-2 overflow-hidden border border-border">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300 ease-out" 
            style={{ width: `${((currentIndex) / cards.length) * 100}%` }}
          ></div>
        </div>
        <div className="text-sm text-muted-foreground font-medium">
          Card {currentIndex + 1} of {cards.length}
        </div>
      </div>

      <Flashcard 
        card={currentCard} 
        isFlipped={isFlipped} 
        setIsFlipped={setIsFlipped} 
      />

      <div className="w-full max-w-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex gap-2">
          <button 
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="p-3 rounded-full border border-border bg-secondary text-foreground disabled:opacity-30 hover:opacity-80 transition-opacity"
            aria-label="Previous card"
          >
            <ChevronLeft size={24} />
          </button>
          <button 
            onClick={handleNext}
            className="p-3 rounded-full border border-border bg-secondary text-foreground hover:opacity-80 transition-opacity"
            aria-label="Skip / Next card"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <button 
            onClick={markDifficult}
            className="flex-1 sm:flex-none px-6 py-3 rounded-xl border border-border bg-secondary text-foreground font-medium hover:bg-muted transition-colors flex items-center justify-center gap-2"
          >
            <X size={18} />
            Hard
          </button>
          <button 
            onClick={markEasy}
            className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <Check size={18} />
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

export default FlashcardDeck;
