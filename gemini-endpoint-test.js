import dotenv from 'dotenv';
import path from 'node:path';
const env = dotenv.config({ path: path.join(process.cwd(), '.env') }).parsed;
const key = env.GEMINI_API_KEY;
const urls = [
  `https://generativelanguage.googleapis.com/v1beta2/models/gemini-2.5-flash:generateText?key=${key}`,
  `https://generativelanguage.googleapis.com/v1beta2/models/gemini-2.5-pro:generateText?key=${key}`,
  `https://generativelanguage.googleapis.com/v1beta2/models/gemini-2.5-flash:generateContent?key=${key}`,
];

const payloads = [
  {
    description: 'input text body',
    body: {
      input: { text: 'Hello world' },
    },
  },
  {
    description: 'input text body with parameters',
    body: {
      input: { text: 'Hello world' },
      temperature: 0.2,
      maxOutputTokens: 50,
      topP: 0.95,
      candidateCount: 1,
    },
  },
  {
    description: 'input content body with parameters',
    body: {
      input: {
        content: [{ type: 'text', text: 'Hello world' }],
      },
      temperature: 0.2,
      maxOutputTokens: 50,
      topP: 0.95,
      candidateCount: 1,
    },
  },
  {
    description: 'simple input content body',
    body: {
      input: {
        content: [{ type: 'text', text: 'Hello world' }],
      },
    },
  },
  {
    description: 'prompt text body',
    body: {
      prompt: { text: 'Hello world' },
    },
  },
  {
    description: 'prompt text body with params',
    body: {
      prompt: { text: 'Hello world' },
      temperature: 0.2,
      maxOutputTokens: 50,
    },
  },
];

async function run() {
  for (const url of urls) {
    for (const payload of payloads) {
      console.log('---');
      console.log(url);
      console.log(payload.description);
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload.body),
        });
        const text = await res.text();
        console.log('status', res.status);
        console.log(text.slice(0, 1200));
      } catch (err) {
        console.error(err);
      }
    }
  }
}
run();
