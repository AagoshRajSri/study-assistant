# Study Assistant AI

An AI-powered flashcard generator that converts notes or topics into interactive study decks. Built for the Frontend Internship Assignment.

## Overview

The user pastes study notes or a topic. The backend sends the text to an LLM, parses the structured JSON response, validates it with Zod, and returns clean flashcard data. The React frontend renders an interactive deck — never displaying raw AI output.

## Architecture

```
User Input
  ↓
React (AbortController + request ID guard)
  ↓
POST /generate
  ↓
Express v5 Backend
  ↓
AI Fallback Pipeline:
  1. Ollama (local, qwen2.5:7b)
  2. Groq (cloud, llama-3.3-70b-versatile)
  3. HuggingFace (cloud, Qwen2.5-72B)
  ↓
extractJSON() → JSON.parse() → Zod validation
  ↓
Normalized flashcard payload
  ↓
React UI — FlashcardDeck component
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v4, Lucide React |
| Backend | Node.js, Express v5, Zod, dotenv, cors |
| AI (primary) | Ollama — qwen2.5:7b (local) |
| AI (fallback 1) | Groq — llama-3.3-70b-versatile |
| AI (fallback 2) | HuggingFace — Qwen/Qwen2.5-72B-Instruct |

## Setup

### Prerequisites
- Node.js v18+
- (Optional) [Ollama](https://ollama.com) for local AI inference

### 1. Clone and install

```bash
git clone https://github.com/AagoshRajSri/study-assistant
cd study-assistant

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
GROQ_API_KEY=your_groq_key_here
HF_TOKEN=your_huggingface_token_here
PORT=5000

# Provider order (first = highest priority)
AI_PROVIDER_ORDER=ollama,groq,huggingface
```

### 3. Run Ollama (optional — local AI)

```bash
# Install from https://ollama.com
ollama pull qwen2.5:7b
ollama serve   # starts on port 11434
```

### 4. Start backend

```bash
cd backend
npm run dev
# → http://localhost:5000
```

### 5. Start frontend

```bash
cd frontend
npm run dev
# → http://localhost:5173
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | For Groq | Get free at console.groq.com |
| `HF_TOKEN` | For HuggingFace | Get at huggingface.co/settings/tokens |
| `PORT` | No | Default: 5000 |
| `AI_PROVIDER_ORDER` | No | Comma-separated. Default: `ollama,groq,huggingface` |
| `OLLAMA_MODEL` | No | Default: `qwen2.5:7b` |
| `GROQ_MODEL` | No | Default: `llama-3.3-70b-versatile` |
| `HF_MODEL` | No | Default: `Qwen/Qwen2.5-72B-Instruct` |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend URL for production. Default: `http://localhost:5000` |

## Features

- **Multi-provider AI**: Tries Ollama → Groq → HuggingFace automatically
- **3D flip animation**: Click or press Space to flip cards
- **Keyboard navigation**: ← → navigate, D = Hard, G = Got it
- **Difficulty tracking**: Mark cards Hard or Got It, retry hard cards
- **Deck history**: Saved to localStorage, searchable, deletable
- **Dark mode**: System preference detected, persisted
- **Abort handling**: Cancels stale requests on re-submit
- **Zod validation**: Every AI response is schema-validated

## Deployment

### Frontend → Vercel

1. Import repo on [vercel.com](https://vercel.com)
2. Set Root Directory: `frontend`
3. Add environment variable: `VITE_API_URL=https://your-backend.onrender.com`

### Backend → Render

1. New Web Service on [render.com](https://render.com)
2. Root Directory: `backend`, Build: `npm install`, Start: `node server.js`
3. Add environment variables: `GROQ_API_KEY`, `HF_TOKEN`, `AI_PROVIDER_ORDER`

## AI Usage Disclosure

This project uses LLMs (Ollama/Groq/HuggingFace) to generate structured JSON flashcards from user-provided text. The AI output is never displayed directly — it is always parsed, validated via Zod, and rendered as UI components.

## Known Limitations

- Ollama requires a machine with at least 8GB RAM for qwen2.5:7b
- Free Render tier spins down after inactivity (~30s cold start)
- HuggingFace free tokens require "Inference Providers" permission enabled

## Future Improvements

- Quiz mode with answer reveal and scoring
- Streaming AI responses for faster perceived speed
- Export deck to PDF/Anki format
- Spaced repetition scheduling (SM-2 algorithm)
- Multi-deck comparison view
