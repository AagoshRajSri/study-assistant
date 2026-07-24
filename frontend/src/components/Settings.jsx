import React from 'react';
import { X, Server, Zap } from 'lucide-react';

const PROVIDER_LABELS = {
  ollama: { label: 'Ollama (Local)', desc: 'qwen2.5:7b — runs on your machine' },
  groq: { label: 'Groq (Cloud)', desc: 'llama-3.3-70b-versatile — ~1s response' },
  huggingface: { label: 'Hugging Face', desc: 'Qwen2.5-72B — cloud fallback' },
};

export default function Settings({ onClose }) {
  return (
    <div className="w-full max-w-3xl" role="region" aria-label="Settings">
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Zap size={28} aria-hidden="true" />
          Settings
        </h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label="Close settings"
        >
          <X size={24} />
        </button>
      </div>

      <section className="bg-card border border-border rounded-3xl p-10 flex flex-col gap-8 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-foreground mb-2 flex items-center gap-2">
            <Server size={20} aria-hidden="true" />
            AI Provider Order
          </h3>
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
            The backend tries providers in this order. Configure via{' '}
            <code className="font-mono bg-secondary px-1.5 py-0.5 rounded text-sm">AI_PROVIDER_ORDER</code>{' '}
            in <code className="font-mono bg-secondary px-1.5 py-0.5 rounded text-sm">backend/.env</code>.
          </p>
          <ol className="flex flex-col gap-2" aria-label="Provider order">
            {['ollama', 'groq', 'huggingface'].map((p, i) => (
              <li key={p} className="flex items-start gap-4 bg-secondary/50 rounded-2xl p-4 border border-border/50">
                <span className="w-6 h-6 rounded-full bg-background border border-border flex items-center justify-center text-xs font-bold text-foreground shrink-0 mt-0.5 shadow-sm">
                  {i + 1}
                </span>
                <div>
                  <p className="text-base font-bold text-foreground">{PROVIDER_LABELS[p].label}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{PROVIDER_LABELS[p].desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="text-lg font-bold text-foreground mb-4">Keyboard Shortcuts</h3>
          <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
            {[
              ['Space / Enter', 'Flip card'],
              ['← / →', 'Navigate cards'],
              ['D', 'Mark as Hard'],
              ['G', 'Mark as Got It'],
              ['Ctrl+Enter', 'Generate deck'],
            ].map(([key, desc]) => (
              <div key={key} className="flex items-center gap-3">
                <kbd className="px-2 py-1 rounded bg-secondary border border-border font-mono text-sm shadow-sm">{key}</kbd>
                <span>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
