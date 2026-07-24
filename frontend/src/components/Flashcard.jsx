import React, { useEffect } from 'react';
import clsx from 'clsx';

function Flashcard({ card, isFlipped, setIsFlipped }) {
  useEffect(() => {
    setIsFlipped(false);
  }, [card, setIsFlipped]);

  return (
    <div 
      className="relative w-full max-w-2xl h-80 md:h-96 cursor-pointer perspective-1000 group"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div 
        className={clsx(
          "w-full h-full duration-500 transform-style-3d shadow-xl rounded-3xl transition-transform border border-border",
          isFlipped ? "rotate-y-180" : ""
        )}
      >
        {/* Front */}
        <div className="absolute inset-0 backface-hidden bg-card text-card-foreground rounded-3xl flex flex-col items-center justify-center p-8 md:p-12 text-center group-hover:shadow-2xl transition-shadow">
          <div className="absolute top-6 left-6 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Question
          </div>
          {card.difficulty && (
            <div className="absolute top-6 right-6 text-xs font-bold px-3 py-1 rounded-full border border-foreground/20 text-foreground uppercase">
              {card.difficulty}
            </div>
          )}
          <h2 className="text-2xl md:text-3xl font-medium leading-tight">
            {card.question}
          </h2>
          <div className="absolute bottom-6 text-sm text-muted-foreground animate-pulse">
            Click to reveal answer
          </div>
        </div>

        {/* Back */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-primary text-primary-foreground rounded-3xl flex flex-col items-center justify-center p-8 md:p-12 text-center group-hover:shadow-2xl transition-shadow">
           <div className="absolute top-6 left-6 text-sm font-semibold text-primary-foreground/70 uppercase tracking-wider">
            Answer
          </div>
          <p className="text-xl md:text-2xl font-medium leading-relaxed">
            {card.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Flashcard;
