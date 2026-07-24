import React from 'react';
import { BookOpen } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center p-16 gap-6 bg-card border border-border rounded-3xl shadow-sm w-full max-w-xl text-center">
      <div className="w-20 h-20 rounded-full border-2 border-border bg-secondary flex items-center justify-center shadow-inner">
        <BookOpen size={36} className="text-muted-foreground" aria-hidden="true" />
      </div>
      <div>
        <h3 className="text-2xl font-bold text-foreground mb-2">Ready to study</h3>
        <p className="text-base text-muted-foreground">
          Paste your notes above and click Generate to create your first deck.
        </p>
      </div>
    </div>
  );
}
