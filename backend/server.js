const express = require('express');
const cors = require('cors');
const { z } = require('zod');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ── Zod Schemas ────────────────────────────────────────────────────────────────
const cardSchema = z.object({
  id: z.union([z.number(), z.string()]),
  question: z.string().min(1),
  answer: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
});

const successSchema = z.object({
  title: z.string().min(1),
  flashcards: z.array(cardSchema).min(1),
});

const errorSchema = z.object({ error: z.string() });
const responseSchema = z.union([successSchema, errorSchema]);

// ── JSON Extraction (strips markdown fences, finds first object) ───────────────
function extractJSON(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try { return JSON.parse(raw.trim()); } catch {}
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fence) { try { return JSON.parse(fence[1].trim()); } catch {} }
  const obj = raw.match(/\{[\s\S]*\}/);
  if (obj) { try { return JSON.parse(obj[0]); } catch {} }
  return null;
}

// ── AI Providers ───────────────────────────────────────────────────────────────
const PROVIDERS = {
  ollama: async (prompt, signal) => {
    const res = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || 'qwen2.5:7b',
        prompt,
        stream: false,
        format: 'json',
      }),
      signal,
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = await res.json();
    return data.response;
  },

  groq: async (prompt, signal) => {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error('GROQ_API_KEY not configured');
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      }),
      signal,
    });
    if (!res.ok) throw new Error(`Groq HTTP ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return data.choices[0].message.content;
  },

  huggingface: async (prompt, signal) => {
    const token = process.env.HF_TOKEN;
    if (!token) throw new Error('HF_TOKEN not configured');
    const res = await fetch('https://router.huggingface.co/hf-inference/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.HF_MODEL || 'Qwen/Qwen2.5-72B-Instruct',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
      }),
      signal,
    });
    if (!res.ok) throw new Error(`HuggingFace HTTP ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return data.choices[0].message.content;
  },
};

// ── Provider Order (configurable via AI_PROVIDER_ORDER env) ───────────────────
function getProviderOrder() {
  return (process.env.AI_PROVIDER_ORDER || 'ollama,groq,huggingface')
    .split(',')
    .map(p => p.trim().toLowerCase())
    .filter(p => p in PROVIDERS);
}

// ── Prompt Builder ─────────────────────────────────────────────────────────────
function buildPrompt(text) {
  return `You are a flashcard generator AI. Convert the user input into structured flashcards.

Return ONLY valid JSON. No markdown. No explanations. No code blocks.

Schema:
{"title":"string","flashcards":[{"id":1,"question":"...","answer":"...","difficulty":"easy|medium|hard"}]}

If input is too vague or insufficient, return exactly:
{"error":"Not enough information."}

Generate 5–12 flashcards. Vary difficulty. Cover key concepts.

User input:
${text}`;
}

// ── POST /generate ─────────────────────────────────────────────────────────────
app.post('/generate', async (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string' || text.trim().length < 5) {
    return res.status(400).json({ error: 'Please provide at least a few words of notes or a topic.' });
  }

  // Abort when client disconnects (Express v5 fix: use res + req.destroyed)
  const controller = new AbortController();
  res.on('close', () => {
    if (req.destroyed && !res.writableFinished) controller.abort();
  });

  const prompt = buildPrompt(text.trim());
  const providers = getProviderOrder();
  const failures = [];

  for (const name of providers) {
    try {
      console.log(`[AI] Trying ${name}...`);
      const raw = await PROVIDERS[name](prompt, controller.signal);
      const parsed = extractJSON(raw);

      if (!parsed) {
        failures.push(`${name}: could not parse JSON`);
        continue;
      }

      const result = responseSchema.safeParse(parsed);
      if (!result.success) {
        failures.push(`${name}: schema mismatch — ${result.error.issues[0]?.message}`);
        continue;
      }

      if ('error' in result.data) {
        return res.status(400).json({ error: result.data.error });
      }

      // Normalize IDs to integers
      const deck = {
        ...result.data,
        provider: name,
        flashcards: result.data.flashcards.map((c, i) => ({
          ...c,
          id: Number(c.id) || i + 1,
        })),
      };

      console.log(`[AI] Success via ${name} — ${deck.flashcards.length} cards`);
      return res.json(deck);

    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('[AI] Request aborted by client');
        return;
      }
      console.warn(`[AI] ${name} failed:`, err.message);
      failures.push(`${name}: ${err.message}`);
    }
  }

  console.error('[AI] All providers failed:', failures);
  return res.status(503).json({
    error: 'All AI providers failed. Please try again.',
    details: failures,
  });
});

// ── GET /health ────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', providers: getProviderOrder(), ts: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`✓ Backend on http://localhost:${PORT}`);
  console.log(`✓ Provider order: ${getProviderOrder().join(' → ')}`);
});
