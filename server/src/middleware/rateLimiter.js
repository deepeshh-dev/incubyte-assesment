const ipMap = new Map();

/**
 * Custom memory rate-limiter middleware
 * @param {object} options
 * @param {number} options.windowMs - Time window in milliseconds (default: 15 minutes)
 * @param {number} options.max - Max requests per window (default: 100)
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 100 } = {}) {
  return (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
      return next();
    }

    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const now = Date.now();

    let record = ipMap.get(ip);
    if (!record || now > record.resetTime) {
      record = {
        count: 0,
        resetTime: now + windowMs,
      };
      ipMap.set(ip, record);
    }

    record.count += 1;

    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.ceil((record.resetTime - now) / 1000);

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', new Date(record.resetTime).toISOString());

    if (record.count > max) {
      res.setHeader('Retry-After', resetSeconds);
      return res.status(429).json({
        status: 'error',
        message: 'Too many requests, please try again later.',
        retryAfter: resetSeconds,
      });
    }

    next();
  };
}

export const rateLimiter = createRateLimiter();
export function clearRateLimiterCache() {
  ipMap.clear();
}
