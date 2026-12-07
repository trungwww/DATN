import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

export const AI_MODEL = 'gemini-3.5-flash-lite';
export const FALLBACK_AI_MODEL = 'gemini-3.8-flash';

export class AiServiceError extends Error {
  statusCode: number;
  code: string;
  step: string;
  retryable: boolean;
  retryAfterMs?: number;

  constructor(
    message: string,
    options: {
      statusCode?: number;
      code?: string;
      step?: string;
      retryable?: boolean;
      retryAfterMs?: number;
    } = {}
  ) {
    super(message);
    this.name = 'AiServiceError';
    this.statusCode = options.statusCode ?? 500;
    this.code = options.code ?? 'AI_ERROR';
    this.step = options.step ?? 'unknown';
    this.retryable = options.retryable ?? false;
    this.retryAfterMs = options.retryAfterMs;
  }
}

let geminiClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;
const GEMINI_REQUEST_INTERVAL_MS = 3000;
let lastGeminiRequestAt = 0;
let geminiRequestQueue: Promise<void> = Promise.resolve();

async function waitForGeminiRequestSlot(): Promise<void> {
  let release: () => void = () => {};
  const previousRequest = geminiRequestQueue;
  geminiRequestQueue = new Promise<void>((resolve) => {
    release = resolve;
  });

  await previousRequest;
  try {
    const waitMs = Math.max(
      0,
      lastGeminiRequestAt + GEMINI_REQUEST_INTERVAL_MS - Date.now()
    );
    if (waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    lastGeminiRequestAt = Date.now();
  } finally {
    release();
  }
}

export function getConfiguredApiKey(): string | undefined {
  const candidates = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY1];
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed && trimmed !== 'MY_GEMINI_API_KEY') {
      return trimmed;
    }
  }
  return undefined;
}

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    return null;
  }
  if (!geminiClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

export function requireGeminiClient(step: string): GoogleGenAI {
  const client = getGeminiClient();
  if (!client) {
    console.error(`[QuizAI][${step}] Neither GEMINI_API_KEY nor GEMINI_API_KEY1 is configured in server environment.`);
    throw new AiServiceError(
      'Hệ thống chưa được cấu hình khóa API Gemini (GEMINI_API_KEY hoặc GEMINI_API_KEY1) trên máy chủ. Vui lòng thiết lập trong Settings > Secrets để sử dụng chức năng AI tạo đề.',
      {
        statusCode: 503,
        code: 'MISSING_API_KEY',
        step,
        retryable: false,
      }
    );
  }
  return client;
}

export function extractJsonFromText<T = unknown>(rawText: string, step: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Attempt to locate outermost JSON object or array if model included prose
    const firstObj = cleaned.indexOf('{');
    const lastObj = cleaned.lastIndexOf('}');
    const firstArr = cleaned.indexOf('[');
    const lastArr = cleaned.lastIndexOf(']');

    let candidate = '';
    if (firstArr !== -1 && lastArr > firstArr && (firstObj === -1 || firstArr < firstObj)) {
      candidate = cleaned.slice(firstArr, lastArr + 1);
    } else if (firstObj !== -1 && lastObj > firstObj) {
      candidate = cleaned.slice(firstObj, lastObj + 1);
    }

    if (candidate) {
      try {
        return JSON.parse(candidate) as T;
      } catch {
        // Fall through to structured error
      }
    }

    throw new AiServiceError(
      'Mô hình AI trả về định dạng JSON không hợp lệ. Hệ thống không thể phân tích kết quả.',
      {
        statusCode: 422,
        code: 'INVALID_JSON',
        step,
        retryable: true,
      }
    );
  }
}

function parseRetryAfterMs(msg: string): number | undefined {
  const secMatch =
    msg.match(/retry\s+(?:in|after)\s+([\d.]+)\s*s/i) ||
    msg.match(/"retryDelay"\s*:\s*"([\d.]+)s"/i);
  if (secMatch) {
    const secs = Number(secMatch[1]);
    if (!Number.isNaN(secs) && secs > 0) {
      return Math.ceil(secs * 1000) + 500;
    }
  }
  return undefined;
}

function parseProviderError(msg: string): any | undefined {
  const firstBrace = msg.indexOf('{');
  const lastBrace = msg.lastIndexOf('}');
  if (firstBrace < 0 || lastBrace <= firstBrace) return undefined;
  try {
    return JSON.parse(msg.slice(firstBrace, lastBrace + 1));
  } catch {
    return undefined;
  }
}

function parseProviderDurationMs(value: unknown): number | undefined {
  if (typeof value !== 'string') return undefined;
  const matches = [...value.matchAll(/([\d.]+)\s*(ms|s|m|h)/gi)];
  if (matches.length === 0) return undefined;

  const multipliers: Record<string, number> = { ms: 1, s: 1000, m: 60_000, h: 3_600_000 };
  const totalMs = matches.reduce(
    (total, match) => total + Number(match[1]) * multipliers[match[2].toLowerCase()],
    0
  );
  return Number.isFinite(totalMs) && totalMs > 0 ? Math.ceil(totalMs) : undefined;
}

function formatRetryDelay(ms: number): string {
  if (ms >= 60_000) return `khoảng ${Math.ceil(ms / 60_000)} phút`;
  return `khoảng ${Math.ceil(ms / 1000)} giây`;
}

function classifyProviderError(err: any, step: string): AiServiceError {
  if (err instanceof AiServiceError) {
    return err;
  }

  const msg = String(err?.message || err || 'Lỗi không xác định từ dịch vụ AI');
  const status = Number(err?.status || err?.statusCode || 0);
  const lower = msg.toLowerCase();
  const providerError = parseProviderError(msg)?.error;
  const providerDetails: any[] = Array.isArray(providerError?.details)
    ? providerError.details
    : [];

  if (status === 429 || lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    const errorInfo = providerDetails.find((detail) =>
      String(detail?.['@type'] || '').endsWith('google.rpc.ErrorInfo')
    );
    const retryInfo = providerDetails.find((detail) =>
      String(detail?.['@type'] || '').endsWith('google.rpc.RetryInfo')
    );
    const quotaFailure = providerDetails.find((detail) =>
      String(detail?.['@type'] || '').endsWith('google.rpc.QuotaFailure')
    );
    const dailyQuotaExhausted = Array.isArray(quotaFailure?.violations) &&
      quotaFailure.violations.some((violation: any) =>
        /per.?day|per.?month|daily|monthly/i.test(String(violation?.quotaId || ''))
      );
    const quotaExhausted =
      errorInfo?.reason === 'QUOTA_EXHAUSTED' || dailyQuotaExhausted;
    const quotaResetMs =
      parseProviderDurationMs(errorInfo?.metadata?.quotaResetDelay) ||
      (quotaExhausted ? parseProviderDurationMs(retryInfo?.retryDelay) : undefined);
    const retryAfterMs =
      quotaResetMs ||
      parseProviderDurationMs(retryInfo?.retryDelay) ||
      parseRetryAfterMs(msg);
    const userMessage = quotaExhausted
      ? `Quota của model Gemini đã hết${quotaResetMs ? `, dự kiến reset sau ${formatRetryDelay(quotaResetMs)}` : ''}. Hãy kiểm tra Rate limits trong Google AI Studio.`
      : 'Gemini đang giới hạn yêu cầu (HTTP 429). Hãy kiểm tra Rate limits trong Google AI Studio hoặc chờ quota được cấp lại.';

    return new AiServiceError(
      userMessage,
      {
        statusCode: 429,
        code: quotaExhausted ? 'QUOTA_EXHAUSTED' : 'RATE_LIMITED',
        step,
        retryable: true,
        retryAfterMs,
      }
    );
  }

  if (status === 503 || lower.includes('503') || lower.includes('unavailable') || lower.includes('overloaded')) {
    return new AiServiceError(
      'Dịch vụ AI tạm thời không khả dụng (HTTP 503). Vui lòng thử lại sau ít giây.',
      { statusCode: 503, code: 'SERVICE_UNAVAILABLE', step, retryable: true }
    );
  }

  if (status === 401 || status === 403 || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
    return new AiServiceError(
      'GEMINI_API_KEY không hợp lệ hoặc không đủ quyền truy cập. Vui lòng kiểm tra lại cấu hình Secrets.',
      { statusCode: 403, code: 'INVALID_API_KEY', step, retryable: false }
    );
  }

  if (status === 404 || lower.includes('not_found')) {
    return new AiServiceError(
      'Mô hình AI không tìm thấy hoặc không được hỗ trợ trên tài khoản hiện tại.',
      { statusCode: 404, code: 'MODEL_NOT_FOUND', step, retryable: true }
    );
  }

  if (lower.includes('timeout') || lower.includes('timed out') || lower.includes('aborted')) {
    return new AiServiceError(
      'Yêu cầu xử lý AI vượt quá thời gian chờ cho phép (Timeout). Vui lòng thử lại.',
      { statusCode: 504, code: 'TIMEOUT', step, retryable: true }
    );
  }

  return new AiServiceError(
    `Lỗi kết nối hoặc xử lý từ máy chủ AI (${status || 500}): ${msg}`,
    { statusCode: status >= 400 ? status : 500, code: 'PROVIDER_ERROR', step, retryable: status >= 500 || status === 0 }
  );
}

async function withTimeout<T>(
  run: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  step: string,
  requestSignal?: AbortSignal
): Promise<T> {
  if (requestSignal?.aborted) {
    throw new AiServiceError('Yêu cầu đã bị hủy.', {
      statusCode: 499,
      code: 'REQUEST_ABORTED',
      step,
      retryable: false,
    });
  }

  const controller = new AbortController();
  let timer: NodeJS.Timeout | undefined;
  let timedOut = false;
  const timeoutMessage =
    step === 'gdpt-generate'
      ? 'Quá thời gian xử lý (Timeout). Vui lòng thử lại với chủ đề ngắn hơn.'
      : `Bước "${step}" vượt quá thời gian chờ (${Math.round(timeoutMs / 1000)}s).`;
  const timeoutError = new AiServiceError(
    timeoutMessage,
    { statusCode: 504, code: 'TIMEOUT', step, retryable: true }
  );
  const abortRequest = () => controller.abort();
  requestSignal?.addEventListener('abort', abortRequest, { once: true });

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
      reject(timeoutError);
    }, timeoutMs);
  });

  try {
    return await Promise.race([run(controller.signal), timeoutPromise]);
  } catch (error) {
    if (timedOut) throw timeoutError;
    if (requestSignal?.aborted) {
      throw new AiServiceError('Yêu cầu đã bị hủy.', {
        statusCode: 499,
        code: 'REQUEST_ABORTED',
        step,
        retryable: false,
      });
    }
    throw error;
  } finally {
    if (timer) clearTimeout(timer);
    requestSignal?.removeEventListener('abort', abortRequest);
  }
}

export async function callGeminiWithRetry<T = GenerateContentResponse>(options: {
  step: string;
  timeoutMs?: number;
  maxRetries?: number;
  primaryModel?: string;
  fallbackModel?: string | null;
  signal?: AbortSignal;
  fn: (ai: GoogleGenAI, model: string, signal: AbortSignal) => Promise<GenerateContentResponse>;
  transform?: (response: GenerateContentResponse) => T;
}): Promise<T> {
  const {
    step,
    timeoutMs = 45000,
    // Gemini can briefly return 429/503 while a model is rate limited or
    // overloaded. Respect the provider retry delay and allow another attempt
    // after switching to the fallback model.
    maxRetries = 3,
    primaryModel = AI_MODEL,
    fallbackModel = FALLBACK_AI_MODEL,
    signal,
    fn,
    transform,
  } = options;
  const ai = requireGeminiClient(step);

  let lastError: AiServiceError | null = null;
  let currentModel = primaryModel;
  const modelErrors = new Map<string, AiServiceError>();
  const exhaustedModels = new Set<string>();

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    await waitForGeminiRequestSlot();
    if (signal?.aborted) {
      throw new AiServiceError('Yêu cầu đã bị hủy.', {
        statusCode: 499,
        code: 'REQUEST_ABORTED',
        step,
        retryable: false,
      });
    }
    const startMs = Date.now();
    try {
      console.log(
        `[QuizAI][${step}] Attempt ${attempt + 1}/${maxRetries + 1} (${currentModel}) starting...`
      );
      const response = await withTimeout(
        (attemptSignal) => fn(ai, currentModel, attemptSignal),
        timeoutMs,
        step,
        signal
      );
      const elapsed = Date.now() - startMs;
      console.log(
        `[QuizAI][${step}] Attempt ${attempt + 1} (${currentModel}) succeeded in ${elapsed}ms.`
      );

      if (transform) {
        return transform(response);
      }
      return response as unknown as T;
    } catch (err: any) {
      if (signal?.aborted) {
        throw new AiServiceError('Yêu cầu đã bị hủy.', {
          statusCode: 499,
          code: 'REQUEST_ABORTED',
          step,
          retryable: false,
        });
      }
      const classified = classifyProviderError(err, step);
      lastError = classified;
      modelErrors.set(currentModel, classified);
      if (classified.code === 'QUOTA_EXHAUSTED') {
        exhaustedModels.add(currentModel);
      }
      const rawSnippet = String(err?.message || '').slice(0, 240);
      console.warn(
        `[QuizAI][${step}] Attempt ${attempt + 1} (${currentModel}) failed (${classified.code}, HTTP ${classified.statusCode}): ${rawSnippet || classified.message}`
      );

      const shouldSwitchModel =
        Boolean(fallbackModel) &&
        currentModel !== fallbackModel &&
        !exhaustedModels.has(fallbackModel!) &&
        (classified.code === 'QUOTA_EXHAUSTED' ||
          classified.code === 'RATE_LIMITED' ||
          classified.code === 'SERVICE_UNAVAILABLE' ||
          classified.code === 'MODEL_NOT_FOUND' ||
          classified.code === 'TIMEOUT');

      // Avoid spending the provider's cooldown retrying a model already returning 429.
      if (
        shouldSwitchModel &&
        attempt < maxRetries &&
        ['QUOTA_EXHAUSTED', 'RATE_LIMITED', 'SERVICE_UNAVAILABLE', 'MODEL_NOT_FOUND'].includes(
          classified.code
        )
      ) {
        console.log(
          `[QuizAI][${step}] Switching model from ${currentModel} to fallback ${fallbackModel} after ${classified.code}...`
        );
        currentModel = fallbackModel!;
        continue;
      }

      const primaryModelError = modelErrors.get(primaryModel);
      if (
        classified.code === 'QUOTA_EXHAUSTED' &&
        currentModel === fallbackModel &&
        primaryModelError?.retryable &&
        primaryModelError.code !== 'QUOTA_EXHAUSTED' &&
        attempt < maxRetries
      ) {
        const retryDelayMs = Math.min(
          120000,
          Math.max(
            3000 * Math.pow(2, attempt),
            primaryModelError.retryAfterMs || 0
          )
        );
        console.log(
          `[QuizAI][${step}] Fallback model quota exhausted; retrying ${primaryModel} after ${retryDelayMs}ms...`
        );
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
        currentModel = primaryModel;
        continue;
      }

      if (
        !classified.retryable ||
        attempt >= maxRetries ||
        classified.code === 'QUOTA_EXHAUSTED' ||
        (step === 'gdpt-generate' && classified.code === 'TIMEOUT')
      ) {
        throw classified;
      }

      const exponentialBackoffMs = Math.min(12000, 3000 * Math.pow(2, attempt));
      // Do not retry sooner than Gemini's suggested delay. Capping this at
      // 15 seconds can repeatedly hit the same active rate limit.
      const backoffMs = Math.min(
        120000,
        Math.max(exponentialBackoffMs, classified.retryAfterMs || 0)
      );
      await new Promise((resolve) => setTimeout(resolve, backoffMs));

      if (shouldSwitchModel && fallbackModel) {
        console.log(
          `[QuizAI][${step}] Switching model from ${currentModel} to fallback ${fallbackModel}...`
        );
        currentModel = fallbackModel;
        continue;
      }
    }
  }

  throw lastError || new AiServiceError('Lỗi AI không xác định', { step });
}
