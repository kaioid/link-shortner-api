import rateLimit from "express-rate-limit";

export const createLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30, // ajustar conforme necessário
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many requests, slow down."
});
