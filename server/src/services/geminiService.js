import { ApiError as GeminiError, GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const TOTAL_TIMEOUT_MS = 80_000;
const MAX_OUTPUT_TOKENS = 32_768;

const UNUSABLE = 'The AI returned an unusable response. Nothing was saved. Please try again.';
const NOT_CONFIGURED = 'AI analysis is not set up correctly on the server';

let client;

function getClient() {
  if (!env.geminiApiKey) {
    console.error('GEMINI_API_KEY is not set');
    throw new ApiError(503, NOT_CONFIGURED);
  }
  client ??= new GoogleGenAI({
    apiKey: env.geminiApiKey,
    vertexai: false,
    httpOptions: {
      // One retry for Google-side hiccups. Never for quota errors.
      retryOptions: { attempts: 2, initialDelay: 2, httpStatusCodes: [500, 502, 503] },
    },
  });
  return client;
}

// Length limits are left out: Gemini can reject schemas with many of them.
// They still apply when the reply is validated.
function toGeminiSchema(schema) {
  const { $schema, ...jsonSchema } = z.toJSONSchema(schema, {
    override: ({ jsonSchema: node }) => {
      delete node.minLength;
      delete node.maxLength;
      delete node.maxItems;
    },
  });
  return jsonSchema;
}

// Logs the detail for the developer and returns a message safe for users.
function toApiError(error, signal) {
  if (signal.aborted) {
    console.error('Gemini request timed out');
    return new ApiError(504, 'The AI took too long to respond. Please try again.');
  }

  console.error(`Gemini request failed (${error.status ?? error.name}): ${error.message}`);
  if (!(error instanceof GeminiError)) {
    return new ApiError(502, 'Could not reach the AI service. Please try again.');
  }
  if (error.status === 429) {
    return new ApiError(429, 'The AI service has reached its usage limit. Please try again later.');
  }
  if (error.status >= 500) {
    return new ApiError(503, 'The AI service is busy. Please try again in a few minutes.');
  }
  // Other 4xx codes mean a bad key, model name or request: not the user's fault.
  return new ApiError(503, NOT_CONFIGURED);
}

function parseReply(response, schema) {
  const finishReason = response.candidates?.[0]?.finishReason;

  if (response.promptFeedback?.blockReason || (finishReason && finishReason !== 'STOP')) {
    console.error(
      `Gemini gave no complete answer: ${response.promptFeedback?.blockReason ?? finishReason}`,
    );
    throw new ApiError(502, UNUSABLE);
  }

  try {
    return schema.parse(JSON.parse(response.text));
  } catch (error) {
    // Log where it failed, never the reply itself: it contains resume details.
    const detail = error.issues?.map((issue) => `${issue.path.join('.')} ${issue.code}`).join(', ');
    console.error(`Gemini reply failed validation: ${detail ?? 'invalid JSON'}`);
    throw new ApiError(502, UNUSABLE);
  }
}

// Sends one prompt and returns data that is guaranteed to match the Zod schema.
export async function generateJson({ systemInstruction, prompt, schema }) {
  const gemini = getClient();
  const signal = AbortSignal.timeout(TOTAL_TIMEOUT_MS);
  let response;

  try {
    response = await gemini.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseJsonSchema: toGeminiSchema(schema),
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        abortSignal: signal,
      },
    });
  } catch (error) {
    throw toApiError(error, signal);
  }

  return { data: parseReply(response, schema), model: env.geminiModel };
}
