import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

const MESSAGES = [
  'Reading your notes...',
  'Analyzing key concepts...',
  'Crafting questions...',
  'Designing your deck...',
  'Reviewing answers...',
  'Finalizing flashcards...',
];

export default function LoadingState() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % MESSAGES.length), 3500);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="flex flex-col items-center justify-center p-16 gap-8 bg-card border border-border rounded-3xl shadow-sm w-full max-w-xl text-center"
      role="status"
      aria-live="polite"
      aria-label="Generating flashcards"
    >
      <div className="w-20 h-20 rounded-full border-2 border-border bg-secondary flex items-center justify-center shadow-inner">
        <Loader2 size={36} className="animate-spin text-primary" aria-hidden="true" />
      </div>
      <div>
        <p className="text-xl font-bold text-foreground transition-all duration-700">
          {MESSAGES[step]}
        </p>
        <p className="text-sm text-muted-foreground mt-2">This may take a few moments</p>
      </div>
    </div>
  );
}
