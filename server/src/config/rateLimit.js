import rateLimit from "express-rate-limit";

export const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 60, // 60 actions / 10min per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: "Too many requests" }
});

export const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10, // don’t let people hammer OTP endpoints
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: "OTP throttled" }
});
