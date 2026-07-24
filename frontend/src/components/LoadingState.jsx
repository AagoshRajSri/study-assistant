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
      className="flex flex-col items-center justify-center py-20 gap-6"
      role="status"
      aria-live="polite"
      aria-label="Generating flashcards"
    >
      <div className="w-16 h-16 rounded-full border-2 border-border flex items-center justify-center">
        <Loader2 size={28} className="animate-spin text-primary" aria-hidden="true" />
      </div>
      <p className="text-base text-muted-foreground font-medium transition-all duration-700">
        {MESSAGES[step]}
      </p>
      <p className="text-xs text-muted-foreground/50">This may take a few moments</p>
    </div>
  );
}
