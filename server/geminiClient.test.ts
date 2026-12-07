import assert from 'node:assert/strict';
import test from 'node:test';
import { GenerateContentResponse } from '@google/genai';
import {
  AI_MODEL,
  AiServiceError,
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

test('aborts the Gemini request when its timeout expires', async () => {
  const previousApiKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = previousApiKey || 'test-key';
  let requestAborted = false;
  let attempts = 0;

  try {
    await assert.rejects(
      callGeminiWithRetry({
        step: 'gdpt-generate',
        timeoutMs: 1000,
        maxRetries: 2,
        fallbackModel: null,
        fn: async (_ai, _model, signal) => {
          attempts += 1;
          return new Promise<GenerateContentResponse>((_resolve, reject) => {
            signal.addEventListener(
              'abort',
              () => {
                requestAborted = true;
                reject(new Error('aborted'));
              },
              { once: true }
            );
          });
        },
      }),
      (error: unknown) => error instanceof AiServiceError && error.code === 'TIMEOUT'
    );

    assert.equal(requestAborted, true);
    assert.equal(attempts, 1);
  } finally {
    if (previousApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = previousApiKey;
    }
  }
});
