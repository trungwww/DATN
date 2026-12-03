import assert from 'node:assert/strict';
import test from 'node:test';
import { GenerateContentResponse } from '@google/genai';
import {
  AI_MODEL,
  callGeminiWithRetry,
  FALLBACK_AI_MODEL,
} from './geminiClient';

test('switches to the fallback model immediately after a rate limit', async () => {
  const previousApiKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = previousApiKey || 'test-key';
  const models: string[] = [];

  try {
    const result = await callGeminiWithRetry<string>({
      step: 'test-rate-limit',
      maxRetries: 1,
      fn: async (_ai, model) => {
        models.push(model);
        if (model === AI_MODEL) {
          throw Object.assign(new Error('HTTP 429'), { status: 429 });
        }
        return { text: 'ok' } as GenerateContentResponse;
      },
      transform: (response) => response.text || '',
    });

    assert.equal(result, 'ok');
    assert.deepEqual(models, [AI_MODEL, FALLBACK_AI_MODEL]);
  } finally {
    if (previousApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = previousApiKey;
    }
  }
});

test('retries the primary model when the fallback quota is exhausted', async () => {
  const previousApiKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = previousApiKey || 'test-key';
  const models: string[] = [];

  try {
    const result = await callGeminiWithRetry<string>({
      step: 'test-fallback-quota',
      maxRetries: 2,
      fn: async (_ai, model) => {
        models.push(model);
        if (model === AI_MODEL && models.length === 1) {
          throw Object.assign(new Error('HTTP 503'), { status: 503 });
        }
        if (model === FALLBACK_AI_MODEL) {
          const response = JSON.stringify({
            error: {
              code: 429,
              status: 'RESOURCE_EXHAUSTED',
              details: [
                {
                  '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
                  violations: [
                    { quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' },
                  ],
                },
              ],
            },
          });
          throw Object.assign(new Error(response), { status: 429 });
        }
        return { text: 'ok' } as GenerateContentResponse;
      },
      transform: (response) => response.text || '',
    });

    assert.equal(result, 'ok');
    assert.deepEqual(models, [AI_MODEL, FALLBACK_AI_MODEL, AI_MODEL]);
  } finally {
    if (previousApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = previousApiKey;
    }
  }
});
