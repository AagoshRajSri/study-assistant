import React from 'react';
import { BookOpen } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
      <div className="w-16 h-16 rounded-full border-2 border-border flex items-center justify-center">
        <BookOpen size={28} className="text-muted-foreground" aria-hidden="true" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-1">Ready to study</h3>
        <p className="text-sm text-muted-foreground">
          Paste your notes above and click Generate to create your first deck.
        </p>
      </div>
    </div>
  );
}
