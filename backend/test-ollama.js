const prompt = 'Create 2 flashcards about photosynthesis. Return ONLY JSON: {"title":"Photosynthesis","flashcards":[{"id":1,"question":"What is photosynthesis?","answer":"Process of converting light energy to chemical energy.","difficulty":"easy"}]}';

console.log('Testing Local Ollama...');
const start = Date.now();
fetch('http://localhost:11434/api/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'qwen2.5:7b',
    prompt: prompt,
    stream: false,
    format: 'json'
  })
}).then(async r => {
  console.log('Ollama Status:', r.status, 'in', Date.now() - start, 'ms');
  console.log('Ollama Body:', await r.text());
}).catch(e => console.error('Ollama Error:', e));
