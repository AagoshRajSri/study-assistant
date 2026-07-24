import React from 'react';

export default function Flashcard({ card, isFlipped, onFlip }) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFlip(); }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={isFlipped ? `Answer: ${card.answer}` : `Question: ${card.question}. Press Space or Enter to reveal answer.`}
      aria-pressed={isFlipped}
      onClick={onFlip}
      onKeyDown={handleKeyDown}
      className="relative w-full max-w-2xl h-80 md:h-96 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-3xl"
      style={{ perspective: '1000px', WebkitPerspective: '1000px' }}
    >
      <div
        className="w-full h-full shadow-xl rounded-3xl border border-border"
        style={{
          transformStyle: 'preserve-3d',
          WebkitTransformStyle: 'preserve-3d',
          transition: 'transform 0.5s ease',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front — Question */}
        <div
          className="absolute inset-0 bg-card text-card-foreground rounded-3xl flex flex-col items-center justify-center p-8 md:p-12 text-center"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          <span className="absolute top-5 left-6 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Question
          </span>
          {card.difficulty && (
            <span className="absolute top-5 right-6 text-xs font-medium px-2.5 py-1 rounded-full border border-border uppercase text-muted-foreground">
              {card.difficulty}
            </span>
          )}
          <p className="text-xl md:text-2xl font-medium leading-snug">{card.question}</p>
          <span className="absolute bottom-5 text-xs text-muted-foreground/60 animate-pulse select-none">
            Click or press Space to reveal
          </span>
        </div>

        {/* Back — Answer */}
        <div
          className="absolute inset-0 bg-primary text-primary-foreground rounded-3xl flex flex-col items-center justify-center p-8 md:p-12 text-center"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <span className="absolute top-5 left-6 text-xs font-semibold uppercase tracking-widest text-primary-foreground/60">
            Answer
          </span>
          <p className="text-xl md:text-2xl font-medium leading-relaxed">{card.answer}</p>
        </div>
      </div>
    </div>
  );
}
