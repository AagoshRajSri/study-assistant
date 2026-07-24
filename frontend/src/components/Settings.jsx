import React from 'react';
import { X, Server, Zap } from 'lucide-react';

const PROVIDER_LABELS = {
  ollama: { label: 'Ollama (Local)', desc: 'qwen2.5:7b — runs on your machine' },
  groq: { label: 'Groq (Cloud)', desc: 'llama-3.3-70b-versatile — ~1s response' },
  huggingface: { label: 'Hugging Face', desc: 'Qwen2.5-72B — cloud fallback' },
};

export default function Settings({ onClose }) {
  return (
    <div className="w-full max-w-xl" role="region" aria-label="Settings">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Zap size={20} aria-hidden="true" />
          Settings
        </h2>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label="Close settings"
        >
          <X size={18} />
        </button>
      </div>

      <section className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
            <Server size={14} aria-hidden="true" />
            AI Provider Order
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            The backend tries providers in this order. Configure via{' '}
            <code className="font-mono bg-secondary px-1 py-0.5 rounded text-xs">AI_PROVIDER_ORDER</code>{' '}
            in <code className="font-mono bg-secondary px-1 py-0.5 rounded text-xs">backend/.env</code>.
          </p>
          <ol className="flex flex-col gap-2" aria-label="Provider order">
            {['ollama', 'groq', 'huggingface'].map((p, i) => (
              <li key={p} className="flex items-start gap-3 bg-secondary rounded-xl p-3">
                <span className="w-5 h-5 rounded-full border border-border flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{PROVIDER_LABELS[p].label}</p>
                  <p className="text-xs text-muted-foreground">{PROVIDER_LABELS[p].desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="text-sm font-semibold text-foreground mb-2">Keyboard Shortcuts</h3>
          <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
            {[
              ['Space / Enter', 'Flip card'],
              ['← / →', 'Navigate cards'],
              ['D', 'Mark as Hard'],
              ['G', 'Mark as Got It'],
              ['Ctrl+Enter', 'Generate deck'],
            ].map(([key, desc]) => (
              <div key={key} className="flex items-center gap-2">
                <kbd className="px-1.5 py-0.5 rounded border border-border font-mono text-xs">{key}</kbd>
                <span>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
