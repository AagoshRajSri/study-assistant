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
      className="relative w-full max-w-4xl h-[400px] md:h-[550px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-3xl group"
      style={{ perspective: '1000px', WebkitPerspective: '1000px' }}
    >
      <div
        className="w-full h-full shadow-sm rounded-3xl border border-border"
        style={{
          transformStyle: 'preserve-3d',
          WebkitTransformStyle: 'preserve-3d',
          transition: 'transform 0.5s ease',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front — Question */}
        <div
          className="absolute inset-0 bg-card text-card-foreground rounded-3xl flex flex-col items-center justify-center p-12 md:p-24 text-center border border-border group-hover:border-border/80 transition-colors"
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
          <p className="text-3xl md:text-5xl font-bold leading-tight tracking-tight text-foreground">{card.question}</p>
          <span className="absolute bottom-5 text-xs text-muted-foreground/60 animate-pulse select-none">
            Click or press Space to reveal
          </span>
        </div>

        {/* Back — Answer */}
        <div
          className="absolute inset-0 bg-primary text-primary-foreground rounded-3xl flex flex-col items-center justify-center p-12 md:p-16 text-center border-2 border-primary"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <span className="absolute top-5 left-6 text-xs font-semibold uppercase tracking-widest text-primary-foreground/60">
            Answer
          </span>
          <p className="text-2xl md:text-4xl font-semibold leading-relaxed tracking-tight">{card.answer}</p>
        </div>
      </div>
    </div>
  );
}
