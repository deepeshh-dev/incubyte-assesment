/**
 * Recursively sanitizes keys in an object, removing any keys that start with '$' or contain '.'
 * @param {any} obj - Object to sanitize
 * @returns {any} Sanitized object
 */
export function sanitize(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitize);
  }

  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    // Strip keys starting with '$' or containing '.'
    if (key.startsWith('$') || key.includes('.')) {
      continue;
    }
    sanitized[key] = sanitize(value);
  }
  return sanitized;
}

/**
 * Express middleware to sanitize body, query, and params of incoming request.
 */
export function sanitizeMiddleware(req, res, next) {
  if (req.body) req.body = sanitize(req.body);
  if (req.query) req.query = sanitize(req.query);
  if (req.params) req.params = sanitize(req.params);
  next();
}
