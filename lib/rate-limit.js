const store = globalThis.__higoldRateLimit || new Map();

if (!globalThis.__higoldRateLimit) {
  globalThis.__higoldRateLimit = store;
}

export function rateLimit(key, limit = 6, windowMs = 60_000) {
  const now = Date.now();

  if (store.size > 10_000) {
    for (const [bucketKey, bucket] of store.entries()) {
      if (bucket.reset <= now) store.delete(bucketKey);
    }
  }

  const bucket = store.get(key);

  if (!bucket || bucket.reset <= now) {
    const reset = now + windowMs;
    store.set(key, { count: 1, reset });
    return { success: true, remaining: limit - 1, reset };
  }

  if (bucket.count >= limit) {
    return { success: false, remaining: 0, reset: bucket.reset };
  }

  bucket.count += 1;
  return {
    success: true,
    remaining: Math.max(0, limit - bucket.count),
    reset: bucket.reset,
  };
}
