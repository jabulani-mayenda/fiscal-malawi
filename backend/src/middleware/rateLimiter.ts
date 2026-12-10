import { Request, Response, NextFunction } from 'express';

interface Bucket { count: number; resetAt: number }
const buckets = new Map<string, Bucket>();
let requestsSinceCleanup = 0;

export function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      if (!bucket && buckets.size >= 10000) {
        for (const [storedKey, storedBucket] of buckets) {
          if (storedBucket.resetAt <= now) buckets.delete(storedKey);
        }
        if (buckets.size >= 10000) return res.status(429).json({ error: 'Request capacity is temporarily limited.' });
      }
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;

    requestsSinceCleanup += 1;
    if (requestsSinceCleanup >= 1000) {
      for (const [storedKey, storedBucket] of buckets) {
        if (storedBucket.resetAt <= now) buckets.delete(storedKey);
      }
      requestsSinceCleanup = 0;
    }

    res.setHeader('RateLimit-Limit', String(maxRequests));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, maxRequests - bucket.count)));
    res.setHeader('RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));
    if (bucket.count > maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({ error: 'Too many requests. Try again later.' });
    }
    return next();
  };
}
