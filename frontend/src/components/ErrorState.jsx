import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="w-full max-w-xl bg-card border border-border rounded-2xl p-8 flex flex-col items-center gap-4 text-center"
    >
      <AlertCircle size={40} className="text-foreground/30" aria-hidden="true" />
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-1">Something went wrong</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Try Again
        </button>
      )}
    </div>
  );
}
