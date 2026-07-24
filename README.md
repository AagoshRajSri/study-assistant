# Study Assistant - AI Flashcard Generator

A full-stack React and Node.js application that leverages AI to automatically generate interactive flashcards from user notes or topics. Built for the Frontend Internship Assignment.

## Features
- **AI-Powered Flashcards**: Uses **Hugging Face API** (`Qwen/Qwen2.5-72B-Instruct`) with automatic fallback to **Local Ollama** (`qwen2.5:7b`) to generate structured JSON flashcards from any notes instantly.
- **Interactive Deck**: Flip animations, previous/next navigation, progress tracking.
- **Spaced Repetition Light**: Mark cards as "Hard" or "Got it", and retry difficult cards at the end of the deck.
- **Robust Failure Handling**:
  - Handles malformed AI JSON.
  - Aborts previous requests if the user clicks generate again.
  - Graceful error UI for timeouts, invalid schema, and insufficient information.
- **Monochrome UI**: Clean black & white design with 3D flip animation and responsive layout.
- **Dark Mode**: High contrast black & white theme toggle.

## Tech Stack
- **Frontend**: React (Vite), TailwindCSS v4, Lucide React icons.
- **Backend**: Node.js, Express, Zod (for strict JSON schema validation), CORS.
- **AI**: Hugging Face Inference API (`Qwen/Qwen2.5-72B-Instruct`) with fallback to local Ollama (`qwen2.5:7b`).

## Configuration
The Hugging Face Access Token is configured in `backend/.env`:
```env
HF_TOKEN=your_huggingface_token_here
PORT=5000
```

If Hugging Face API fails or is unavailable, the backend automatically falls back to your local Ollama instance (`http://localhost:11434/api/generate`).

## Prerequisites (Optional for Ollama Fallback)
1. **Node.js** (v18+)
2. (Optional) **Ollama** installed locally if you want offline/local fallback.
   ```bash
   ollama pull qwen2.5:7b
   ```

## Setup & Running

### 1. Backend
Navigate to the backend folder:
```bash
cd backend
npm install
npm run dev
```
The backend will start on `http://localhost:5000`.

### 2. Frontend
Open a new terminal and navigate to the frontend folder:
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on `http://localhost:5173` (or similar Vite port).

## Project Structure
- `/backend`: Express API (`server.js`) handling Hugging Face API + Ollama fallback & Zod validation.
- `/frontend`: Vite React app.
  - `/src/App.jsx`: Main application state and data fetching.
  - `/src/components/FlashcardDeck.jsx`: Logic for progressing through the deck and tracking difficulty.
  - `/src/components/Flashcard.jsx`: The individual card with 3D flip animations.

## Limitations & Architecture
- **Hugging Face API**: Cloud LLM inference using `Qwen/Qwen2.5-72B-Instruct`.
- **Zod**: Ensures that the AI output strictly adheres to the expected `{ title, flashcards: [{id, question, answer, difficulty}] }` schema.
- **AbortController**: Used both in the frontend to cancel pending fetches and in the backend to abort requests if the client disconnects.
