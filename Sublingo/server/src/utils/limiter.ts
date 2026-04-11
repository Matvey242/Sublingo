import rateLimit from 'express-rate-limit'

export const apiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 350
})

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 7,
  message: 'Слишком много попыток входа'
})
