import 'server-only';

/**
 * Ліміт частоти запитів: ковзне вікно в пам'яті процесу.
 *
 * Для одного інстансу цього достатньо. Інтерфейс навмисно простий,
 * щоб замінити сховище на Redis без змін у місцях виклику.
 */

type Bucket = { hits: number[] };

const buckets = new Map<string, Bucket>();

/** Періодичне прибирання, щоб мапа не росла нескінченно. */
let lastSweep = 0;

function sweep(now: number, windowMs: number): void {
  if (now - lastSweep < windowMs) return;
  lastSweep = now;

  for (const [key, bucket] of buckets) {
    const alive = bucket.hits.filter((time) => now - time < windowMs);
    if (alive.length === 0) buckets.delete(key);
    else bucket.hits = alive;
  }
}

/** Витягує IP клієнта з заголовків проксі. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  return request.headers.get('x-real-ip') ?? 'unknown';
}

export type RateLimitOptions = {
  /** Логічна група лічильника, напр. `leads` */
  key: string;
  limit: number;
  windowMs: number;
  /** Явний ідентифікатор замість IP */
  identifier?: string;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export function checkRateLimit(request: Request, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  sweep(now, options.windowMs);

  const identity = options.identifier ?? clientIp(request);
  const bucketKey = `${options.key}:${identity}`;

  const bucket = buckets.get(bucketKey) ?? { hits: [] };
  const hits = bucket.hits.filter((time) => now - time < options.windowMs);

  if (hits.length >= options.limit) {
    const oldest = hits[0] ?? now;
    const retryAfterMs = options.windowMs - (now - oldest);

    buckets.set(bucketKey, { hits });

    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
    };
  }

  hits.push(now);
  buckets.set(bucketKey, { hits });

  return { allowed: true, remaining: options.limit - hits.length, retryAfterSeconds: 0 };
}

/** Скидання лічильників — використовується тестами. */
export function resetRateLimits(): void {
  buckets.clear();
  lastSweep = 0;
}
