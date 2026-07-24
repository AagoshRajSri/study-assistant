import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="w-full max-w-xl bg-card border border-border rounded-3xl p-12 flex flex-col items-center gap-6 text-center shadow-sm"
    >
      <AlertCircle size={48} className="text-foreground/30" aria-hidden="true" />
      <div>
        <h3 className="text-2xl font-bold text-foreground mb-2">Something went wrong</h3>
        <p className="text-base text-muted-foreground leading-relaxed">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 flex items-center gap-2 px-8 py-3 rounded-full bg-primary text-primary-foreground font-bold hover:scale-[1.02] active:scale-95 transition-all duration-200 shadow-sm"
        >
          <RefreshCw size={18} aria-hidden="true" />
          Try Again
        </button>
      )}
    </div>
  );
}
