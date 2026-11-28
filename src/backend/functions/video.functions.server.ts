import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { fetchTranscript } from "youtube-transcript";
import { OpenAI } from "openai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../../..");
dotenv.config({ path: path.join(projectRoot, ".env") });

function getYouTubeVideoId(url: string): string | null {
  const trimmed = url.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/v\/)([A-Za-z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    }
  } catch {
    // ignore invalid URL parsing
  }

  return null;
}

function getOutputText(response: unknown): string {
  if (response && typeof response === "object" && "output_text" in response) {
    return String((response as any).output_text ?? "").trim();
  }
  if (response && typeof response === "object" && "output" in response) {
    const output = (response as any).output;
    if (Array.isArray(output)) {
      return output
        .flatMap((item) => {
          if (item?.content && Array.isArray(item.content)) {
            return item.content.map((part: any) => String(part?.text ?? "")).join("");
          }
          return String(item?.text ?? "");
        })
        .join("\n")
        .trim();
    }
  }
  return "";
}

function getGeminiText(response: any): string {
  if (!response) return "";
  const candidate = Array.isArray(response.candidates) ? response.candidates[0] : null;
  if (candidate) {
    const content = candidate.content ?? candidate.output ?? null;
    if (content) {
      if (Array.isArray(content.parts)) {
        return content.parts
          .map((part: any) => String(part?.text ?? ""))
          .join("")
          .trim();
      }
      if (typeof content.text === "string") {
        return content.text.trim();
      }
    }
  }
  if (typeof response.output === "string") {
    return response.output.trim();
  }
  return "";
}

function isGeminiRetryableStatus(status: number | null | undefined) {
  return status === 429 || status === 503 || status === 500 || status === 502 || status === 504;
}

function createGeminiRequestBody(opts: { model: string; input: string; maxTokens?: number }) {
  return {
    model: `models/${opts.model}`,
    contents: [
      {
        role: "user",
        parts: [{ text: opts.input }],
      },
    ],
    generation_config: {
      max_output_tokens: opts.maxTokens ?? 1024,
      temperature: 0.2,
      top_p: 0.95,
      candidate_count: 1,
    },
  };
}

async function callGemini(opts: { model: string; input: string; maxTokens?: number }, geminiKey: string) {
  const url = `https://generativelanguage.googleapis.com/v1/models/${opts.model}:generateContent?key=${geminiKey}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(createGeminiRequestBody(opts)),
  });

  const bodyText = await response.text();
  let body: any = null;
  try {
    body = JSON.parse(bodyText);
  } catch {
    // keep body null if response is not JSON
  }

  if (response.ok) {
    return body ?? { text: bodyText };
  }

  const errorMessage = body?.error?.message ?? bodyText ?? "Unknown Gemini error";
  const error = new Error(`Gemini request failed (${response.status}): ${errorMessage}`);
  (error as any).status = response.status;
  (error as any).isGeminiQuotaExceeded =
    response.status === 429 ||
    String(body?.error?.status ?? "").toLowerCase().includes("resource_exhausted") ||
    /quota|exceeded|resource_exhausted/i.test(errorMessage);
  (error as any).retryDelay = body?.error?.details?.find((detail: any) => detail["@type"]?.includes("RetryInfo"))?.retryDelay;
  throw error;
}

async function callOpenAIWithFallback(opts: { model: string; input: string }, client: OpenAI) {
  try {
    return await client.responses.create(opts);
  } catch (err: any) {
    const msg = String(err?.message ?? err ?? "");
    const status = err?.status ?? err?.statusCode ?? null;
    if (status === 429 || /quota|exceeded|billing|limit/i.test(msg)) {
      return await client.responses.create({ ...opts, model: "gpt-3.5-turbo" });
    }
    throw err;
  }
}

async function callGeminiWithFallback(opts: { model: string; input: string; maxTokens?: number }, geminiKey: string) {
  const fallbackGeminiModels = [
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-2.5-pro",
  ];

  const retryable = (err: any) => {
    const msg = String(err?.message ?? err ?? "");
    const status = err?.status ?? null;
    return (
      isGeminiRetryableStatus(status) ||
      /quota|exceeded|billing|limit|high demand|resource_exhausted|temporarily unavailable|free_tier_requests/i.test(msg)
    );
  };

  const models = [opts.model, ...fallbackGeminiModels.filter((m) => m !== opts.model)];
  let lastError: any = null;
  for (const model of models) {
    try {
      return await callGemini({ ...opts, model }, geminiKey);
    } catch (err: any) {
      lastError = err;
      if (!retryable(err)) {
        throw err;
      }
    }
  }

  throw lastError;
}

export async function generateVideoSummaryImpl(data: { url: string }) {
  const videoId = getYouTubeVideoId(data.url);
  if (!videoId) {
    throw new Error("Please provide a valid YouTube video URL or video ID.");
  }

  let transcriptItems;
  try {
    transcriptItems = await fetchTranscript(videoId);
  } catch (err: any) {
    const available = err?.availableLanguages ?? err?.available?.languages;
    if (Array.isArray(available) && available.length > 0) {
      const langCode = (available[0].code ?? available[0]) as string;
      transcriptItems = await fetchTranscript(videoId, { lang: langCode });
    } else {
      throw new Error("Could not retrieve a transcript for that video.");
    }
  }

  if (!Array.isArray(transcriptItems) || transcriptItems.length === 0) {
    throw new Error("Could not retrieve a transcript for that video.");
  }

  let transcriptText = transcriptItems.map((item) => item.text.trim()).filter(Boolean).join(" ");
  const hasDevanagari = /[\u0900-\u097F]/.test(transcriptText);

  let openAiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!openAiKey && !geminiKey) {
    throw new Error("OPENAI_API_KEY or GEMINI_API_KEY is not configured on the server.");
  }
  if (openAiKey && geminiKey && openAiKey === geminiKey) {
    openAiKey = undefined;
  }

  const useGemini = Boolean(geminiKey);
  const client = openAiKey ? new OpenAI({ apiKey: openAiKey }) : null;
  const geminiDefaultModel = "gemini-3.6-flash";
  const openAiDefaultModel = "gpt-4.1-mini";
  const transcriptSliceLength = 24000;

  async function callAIWithFallback(opts: { model: string; input: string; maxTokens?: number }) {
    if (useGemini) {
      try {
        return await callGeminiWithFallback(opts, geminiKey!);
      } catch (err: any) {
        const msg = String(err?.message ?? err ?? "");
        const isQuotaError = Boolean(
          err?.isGeminiQuotaExceeded ||
          /quota|exceeded|billing|limit|high demand|resource_exhausted|temporarily unavailable|429/i.test(msg)
        );
        if (isQuotaError && client) {
          try {
            return await callOpenAIWithFallback({ model: openAiDefaultModel, input: opts.input }, client);
          } catch (openAiErr: any) {
            throw new Error(
              `Gemini quota exceeded and OpenAI fallback failed: ${String(openAiErr?.message ?? openAiErr ?? "unknown error")}`
            );
          }
        }
        if (isQuotaError) {
          const retrySeconds = err?.retryDelay ?? "a few";
          throw new Error(
            `Gemini quota exceeded. Please wait ${retrySeconds} seconds and try again, or set a valid OPENAI_API_KEY for fallback if available.`
          );
        }
        throw err;
      }
    }
    return await callOpenAIWithFallback(opts, client!);
  }

  if (hasDevanagari) {
    const translatePrompt = `Translate the following transcript from Hindi (Devanagari) into clear, natural English. Preserve meaning and keep sentence breaks where appropriate. Respond with only the translated text.\n\n${transcriptText.slice(0, transcriptSliceLength)}`;
    const translateResp = await callAIWithFallback({
      model: useGemini ? geminiDefaultModel : "gpt-4o-mini",
      input: translatePrompt,
      maxTokens: 2048,
    });
    const translated = useGemini ? getGeminiText(translateResp) : getOutputText(translateResp);
    if (!translated) throw new Error("Translation failed.");
    transcriptText = translated;
  }

  const prompt = `You are an expert video transcript analyzer. The text below is ONLY the spoken transcript from a YouTube video.

Use only the transcript content to summarize the video. Do NOT summarize the website, app, project, prompt, or any unrelated content.
Do NOT add any information that is not explicitly present in the transcript.

Create exactly these sections in plain text with headings:
1) Summary of the video's content and main message.
2) Key takeaways and important concepts.
3) Notes: concise study notes that capture the main points.
4) Flashcards: at least 6 question-answer pairs based on the video content.
5) Mind map: create 5-8 concept-to-supporting-idea branches from this video's content. Put each branch on its own line in the format "Main concept: supporting idea".
6) Four quiz questions and answers to test understanding.

If the transcript contains unrelated UI text or metadata, ignore that and summarize only the spoken video content.

Output only the study material sections. Do not include any explanation about the prompt, app, or process.

Video transcript:
${transcriptText.slice(0, transcriptSliceLength)}`;

  const response = await callAIWithFallback({
    model: useGemini ? geminiDefaultModel : openAiDefaultModel,
    input: prompt,
    maxTokens: 2048,
  });
  const outputText = useGemini ? getGeminiText(response) : getOutputText(response);
  if (!outputText) {
    throw new Error("The AI service did not return a valid summary.");
  }

  return { summary: outputText };
}
