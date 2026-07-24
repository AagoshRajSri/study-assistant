const express = require('express');
const cors = require('cors');
const { z } = require('zod');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const flashcardSchema = z.object({
  id: z.number().or(z.string()),
  question: z.string(),
  answer: z.string(),
  difficulty: z.string(),
});

const responseSchema = z.object({
  title: z.string(),
  flashcards: z.array(flashcardSchema),
}).or(z.object({
  error: z.string()
}));

async function generateWithGroq(prompt, signal) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY missing');

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' }
    }),
    signal: signal
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

async function generateWithHuggingFace(prompt, signal) {
  const token = process.env.HF_TOKEN;
  if (!token) throw new Error('HF_TOKEN missing');

  const response = await fetch('https://router.huggingface.co/hf-inference/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'Qwen/Qwen2.5-72B-Instruct',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' }
    }),
    signal: signal
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Hugging Face API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

async function generateWithOllama(prompt, signal) {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'qwen2.5:7b',
      prompt: prompt,
      stream: false,
      format: 'json'
    }),
    signal: signal
  });

  if (!response.ok) throw new Error(`Ollama returned status: ${response.status}`);
  const data = await response.json();
  return data.response;
}

app.post('/generate', async (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Text input is required.' });
  }

  const controller = new AbortController();
  // In Express v5, req 'close' fires after body is consumed (not on disconnect).
  // Use res 'close' + req.destroyed to detect actual client disconnects.
  res.on('close', () => {
    if (req.destroyed && !res.writableFinished) {
      controller.abort();
    }
  });

  const prompt = `
You are a flashcard generator. Convert the user's input into structured JSON representing flashcards.
The user enters free-form notes or a topic.

Return ONLY JSON. No explanations, no markdown formatting, no code blocks (do not wrap in \`\`\`json). Just the raw JSON object.

Schema:
{
  "title":"string",
  "flashcards":[
    {
      "id":1,
      "question":"...",
      "answer":"...",
      "difficulty":"easy"
    }
  ]
}

If insufficient information exists in the input, return exactly:
{
  "error":"Not enough information."
}

User input:
${text}
`;

  try {
    let rawResponse;

    // 1. Try Groq API first (verified instant 1s response)
    try {
      console.log('Attempting flashcard generation via Groq API...');
      rawResponse = await generateWithGroq(prompt, controller.signal);
      console.log('Successfully generated response via Groq API');
    } catch (groqError) {
      if (groqError.name === 'AbortError' || groqError.message?.includes('aborted')) throw groqError;
      console.warn('Groq failed, trying Hugging Face...', groqError.message);

      // 2. Try Hugging Face fallback
      try {
        rawResponse = await generateWithHuggingFace(prompt, controller.signal);
        console.log('Successfully generated response via Hugging Face API');
      } catch (hfError) {
        if (hfError.name === 'AbortError' || hfError.message?.includes('aborted')) throw hfError;
        console.warn('Hugging Face failed, trying local Ollama fallback...', hfError.message);

        // 3. Try Ollama fallback
        try {
          rawResponse = await generateWithOllama(prompt, controller.signal);
          console.log('Successfully generated response via Ollama');
        } catch (ollamaError) {
          if (ollamaError.name === 'AbortError' || ollamaError.message?.includes('aborted')) throw ollamaError;
          throw new Error('All AI providers (Groq, Hugging Face, Ollama) failed.');
        }
      }
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(rawResponse);
    } catch (parseError) {
      const match = rawResponse.match(/```json\s*([\s\S]*?)\s*```/);
      if (match && match[1]) {
        try {
          parsedJson = JSON.parse(match[1]);
        } catch (e) {
          return res.status(400).json({ error: 'Invalid AI response format' });
        }
      } else {
        return res.status(400).json({ error: 'Invalid AI response format' });
      }
    }

    const validationResult = responseSchema.safeParse(parsedJson);
    if (!validationResult.success) {
      console.error('Validation error:', validationResult.error);
      return res.status(400).json({ error: 'Invalid AI response format' });
    }

    if (validationResult.data.error) {
      return res.status(400).json({ error: validationResult.data.error });
    }

    return res.json(validationResult.data);
  } catch (error) {
    if (error.name === 'AbortError' || error.message?.includes('aborted')) {
      console.log('Request was aborted by client');
      return;
    }
    console.error('Error generating flashcards:', error.message);
    return res.status(500).json({ 
      error: 'Failed to generate flashcards. Please try again.' 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend is running on http://localhost:${PORT}`);
});
