const requestCounts = new Map();
const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000; // 15 min
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100;

export const rateLimiter = (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const windowStart = now - windowMs;

  // Initialize or get counter
  if (!requestCounts.has(ip)) {
    requestCounts.set(ip, []);
  }

  let timestamps = requestCounts.get(ip);
  
  // Remove old timestamps outside the window
  timestamps = timestamps.filter(time => time > windowStart);
  
  if (timestamps.length >= maxRequests) {
    res.set('Retry-After', Math.ceil(windowMs / 1000));
    return res.status(429).json({
      success: false,
      status: 429,
      message: 'Too many requests, please try again later',
    });
  }

  timestamps.push(now);
  requestCounts.set(ip, timestamps);

  // Cleanup old entries
  if (requestCounts.size > 10000) {
    const now = Date.now();
    for (const [ip, timestamps] of requestCounts.entries()) {
      const active = timestamps.filter(t => t > now - windowMs);
      if (active.length === 0) {
        requestCounts.delete(ip);
      } else {
        requestCounts.set(ip, active);
      }
    }
  }

  next();
};
